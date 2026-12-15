import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleOracleError, oracledb, withConnection } from "@/lib/oracle";

const restockSchema = z.object({
  quantity: z.number().finite(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse<{ ingredientId: number; newStock: number } | { message: string }>> {
  try {
    const { id } = await context.params;
    const ingredientId = Number(id);
    if (!Number.isInteger(ingredientId) || ingredientId <= 0) {
      return NextResponse.json(
        { message: "Invalid ingredient ID." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsed = restockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid restock quantity." },
        { status: 400 },
      );
    }

    const newStock = await withConnection("ciscs-inventory", async (conn) => {
      const res = await conn.execute<{ p_new_stock: number }>(
        `BEGIN
           alkad_admin.sp_restock_ingredient(
             p_ingredient_id => :p_ingredient_id,
             p_added_qty     => :p_added_qty,
             p_new_stock     => :p_new_stock
           );
         END;`,
        {
          p_ingredient_id: ingredientId,
          p_added_qty: parsed.data.quantity,
          p_new_stock: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        },
      );
      await conn.commit();
      return res.outBinds.p_new_stock;
    });

    return NextResponse.json({ ingredientId, newStock });
  } catch (err) {
    return handleOracleError(err);
  }
}
