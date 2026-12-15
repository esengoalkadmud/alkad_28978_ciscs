import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleOracleError, oracledb, withConnection } from "@/lib/oracle";
import type { OrderDetailRow } from "@/types/ciscs";

interface OrderSqlRow {
  ORDERID: number;
  ORDER_DATE: string;
  MENUITEM: string;
  INGREDIENT: string;
  QUANTITY: number;
}

const placeOrderSchema = z.object({
  menuItemId: z.number().int().positive("Select a valid menu item."),
  quantity: z.number().finite(),
});

export async function GET(): Promise<NextResponse<OrderDetailRow[] | { message: string }>> {
  try {
    const rows = await withConnection("ciscs-pos", async (conn) => {
      const res = await conn.execute<OrderSqlRow>(
        `SELECT OrderID,
                TO_CHAR(OrderDate, 'YYYY-MM-DD HH24:MI') AS ORDER_DATE,
                MenuItem,
                Ingredient,
                Quantity
           FROM alkad_admin.vw_order_details
          ORDER BY OrderID DESC
          FETCH FIRST 100 ROWS ONLY`,
      );
      return (res.rows ?? []).map((row) => ({
        orderId: row.ORDERID,
        orderDate: row.ORDER_DATE,
        menuItem: row.MENUITEM,
        ingredient: row.INGREDIENT,
        quantity: row.QUANTITY,
      }));
    });
    return NextResponse.json(rows);
  } catch (err) {
    return handleOracleError(err);
  }
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<{ orderId: number } | { message: string }>> {
  try {
    const body = await request.json();
    const parsed = placeOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid order payload." },
        { status: 400 },
      );
    }

    const orderId = await withConnection("ciscs-pos", async (conn) => {
      const res = await conn.execute<{ p_order_id: number }>(
        `BEGIN
           alkad_admin.sp_place_order(
             p_menu_item_id => :p_menu_item_id,
             p_quantity     => :p_quantity,
             p_order_id     => :p_order_id
           );
         END;`,
        {
          p_menu_item_id: parsed.data.menuItemId,
          p_quantity: parsed.data.quantity,
          p_order_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        },
      );
      await conn.commit();
      return res.outBinds.p_order_id;
    });

    return NextResponse.json({ orderId }, { status: 201 });
  } catch (err) {
    return handleOracleError(err);
  }
}
