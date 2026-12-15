import { NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";
import type { SupplierSummary } from "@/types/ciscs";

interface SupplierRow {
  SUPPLIERID: number;
  SUPPLIERNAME: string;
  INGREDIENT_COUNT: number;
}

export async function GET(): Promise<NextResponse<SupplierSummary[] | { message: string }>> {
  try {
    const rows = await withConnection("ciscs-admin", async (conn) => {
      const res = await conn.execute<SupplierRow>(
        `SELECT SupplierID,
                SupplierName,
                Ingredient_Count
           FROM alkad_admin.vw_suppliers_summary
          ORDER BY SupplierID ASC`,
      );
      return (res.rows ?? []).map((row) => ({
        supplierId: row.SUPPLIERID,
        supplierName: row.SUPPLIERNAME,
        ingredientCount: row.INGREDIENT_COUNT,
      }));
    });
    return NextResponse.json(rows);
  } catch (err) {
    return handleOracleError(err);
  }
}
