import { NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";
import type { MenuItem } from "@/types/ciscs";

interface MenuItemRow {
  MENUITEMID: number;
  NAME: string;
  PRICE: number;
}

export async function GET(): Promise<NextResponse<MenuItem[] | { message: string }>> {
  try {
    const rows = await withConnection("ciscs-pos", async (conn) => {
      const res = await conn.execute<MenuItemRow>(
        `SELECT MenuItemID,
                Name,
                Price
           FROM alkad_admin.vw_menu_items
          ORDER BY MenuItemID ASC`,
      );
      return (res.rows ?? []).map((row) => ({
        menuItemId: row.MENUITEMID,
        name: row.NAME,
        price: row.PRICE,
      }));
    });
    return NextResponse.json(rows);
  } catch (err) {
    return handleOracleError(err);
  }
}
