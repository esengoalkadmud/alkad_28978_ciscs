import { NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";
import type { IngredientItem, SalesAnalyticsPoint } from "@/types/ciscs";

interface SalesAnalyticsRow {
  ORDER_DATE: string;
  TOTAL_ORDERS: number;
  DAILY_REVENUE: number;
  RUNNING_TOTAL: number;
  YESTERDAY_REVENUE: number | null;
}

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

export async function GET(): Promise<
  NextResponse<
    { sales: SalesAnalyticsPoint[]; inventory: IngredientItem[] } | { message: string }
  >
> {
  try {
    const data = await withConnection("ciscs-admin", async (conn) => {
      const salesRes = await conn.execute<SalesAnalyticsRow>(
        `SELECT TO_CHAR(OrderDate, 'YYYY-MM-DD') AS ORDER_DATE,
                Total_Orders,
                Daily_Revenue,
                Running_Total,
                Yesterday_Revenue
           FROM alkad_admin.vw_sales_analytics
          ORDER BY OrderDate ASC`,
      );

      const invRes = await conn.execute<IngredientRow>(
        `SELECT IngredientID,
                Name,
                Current_Stock,
                Min_Threshold,
                SupplierID,
                SupplierName,
                Spoilage_Risk,
                Stock_Status
           FROM alkad_admin.vw_inventory_status
          ORDER BY IngredientID ASC`,
      );

      return {
        sales: (salesRes.rows ?? []).map((row) => ({
          orderDate: row.ORDER_DATE,
          totalOrders: row.TOTAL_ORDERS,
          dailyRevenue: row.DAILY_REVENUE,
          runningTotal: row.RUNNING_TOTAL,
          yesterdayRevenue: row.YESTERDAY_REVENUE,
        })),
        inventory: (invRes.rows ?? []).map((row) => ({
          ingredientId: row.INGREDIENTID,
          name: row.NAME,
          currentStock: row.CURRENT_STOCK,
          minThreshold: row.MIN_THRESHOLD,
          supplierId: row.SUPPLIERID,
          supplierName: row.SUPPLIERNAME,
          spoilageRisk: row.SPOILAGE_RISK,
          stockStatus: row.STOCK_STATUS,
        })),
      };
    });

    return NextResponse.json(data);
  } catch (err) {
    return handleOracleError(err);
  }
}
