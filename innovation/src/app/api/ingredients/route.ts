import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleOracleError, oracledb, withConnection } from "@/lib/oracle";
import type { IngredientItem } from "@/types/ciscs";

interface IngredientRow {
  INGREDIENTID: number;
  NAME: string;
  CURRENT_STOCK: number;
  MIN_THRESHOLD: number;
  SUPPLIERID: number | null;
  SUPPLIERNAME: string;
  SPOILAGE_RISK: "HIGH RISK" | "LOW RISK";
  STOCK_STATUS: "LOW STOCK" | "OK";
}

const SORT_WHITELIST: Record<string, string> = {
  NAME: "Name ASC",
  STOCK: "Current_Stock ASC, Name ASC",
  THRESHOLD: "Min_Threshold DESC, Name ASC",
  RISK: "CASE WHEN Stock_Status = 'LOW STOCK' THEN 0 ELSE 1 END, Current_Stock ASC",
};

const addIngredientSchema = z.object({
  name: z.string().trim().min(1, "Ingredient name is required."),
  stock: z.number().finite(),
  minThreshold: z.number().finite(),
  supplierId: z.number().int().positive().nullable().optional(),
});

export async function GET(
  request: NextRequest,
): Promise<NextResponse<IngredientItem[] | { message: string }>> {
  try {
    const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";
    const lowStockOnly = request.nextUrl.searchParams.get("lowStockOnly") === "true";
    const sortParam = (request.nextUrl.searchParams.get("sort") ?? "").toUpperCase();
    const orderBy = SORT_WHITELIST[sortParam] ?? "IngredientID ASC";

    const rows = await withConnection("ciscs-inventory", async (conn) => {
      const clauses: string[] = [];
      const binds: oracledb.BindParameters = {};

      if (search.length > 0) {
        clauses.push("UPPER(Name) LIKE '%' || UPPER(:search) || '%'");
        binds.search = search;
      }
      if (lowStockOnly) {
        clauses.push("Stock_Status = 'LOW STOCK'");
      }

      const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

      const res = await conn.execute<IngredientRow>(
        `SELECT IngredientID,
                Name,
                Current_Stock,
                Min_Threshold,
                SupplierID,
                SupplierName,
                Spoilage_Risk,
                Stock_Status
           FROM alkad_admin.vw_inventory_status
           ${whereSql}
          ORDER BY ${orderBy}`,
        binds,
      );

      return (res.rows ?? []).map((row) => ({
        ingredientId: row.INGREDIENTID,
        name: row.NAME,
        currentStock: row.CURRENT_STOCK,
        minThreshold: row.MIN_THRESHOLD,
        supplierId: row.SUPPLIERID,
        supplierName: row.SUPPLIERNAME,
        spoilageRisk: row.SPOILAGE_RISK,
        stockStatus: row.STOCK_STATUS,
      }));
    });

    return NextResponse.json(rows);
  } catch (err) {
    return handleOracleError(err);
  }
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<{ ingredientId: number } | { message: string }>> {
  try {
    const body = await request.json();
    const parsed = addIngredientSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid ingredient payload." },
        { status: 400 },
      );
    }

    const { name, stock, minThreshold, supplierId } = parsed.data;

    const ingredientId = await withConnection("ciscs-inventory", async (conn) => {
      const res = await conn.execute<{ p_ingredient_id: number }>(
        `BEGIN
           alkad_admin.sp_add_ingredient(
             p_name          => :p_name,
             p_stock         => :p_stock,
             p_min_threshold => :p_min_threshold,
             p_supplier_id   => :p_supplier_id,
             p_ingredient_id => :p_ingredient_id
           );
         END;`,
        {
          p_name: name,
          p_stock: stock,
          p_min_threshold: minThreshold,
          p_supplier_id: supplierId ?? null,
          p_ingredient_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
        },
      );
      await conn.commit();
      return res.outBinds.p_ingredient_id;
    });

    return NextResponse.json({ ingredientId }, { status: 201 });
  } catch (err) {
    return handleOracleError(err);
  }
}
