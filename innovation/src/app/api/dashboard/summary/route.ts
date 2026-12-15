import { NextResponse } from "next/server";
import { handleOracleError, withConnection } from "@/lib/oracle";
import type { DashboardSummary } from "@/types/ciscs";

interface InvSummaryRow {
  TOTAL_UNITS: number;
  TOTAL_INGREDIENTS: number;
  LOW_STOCK_COUNT: number;
}

interface SalesSummaryRow {
  TOTAL_ORDERS: number;
  TOTAL_REVENUE: number;
}

export async function GET(): Promise<NextResponse<DashboardSummary | { message: string }>> {
  try {
    const summary = await withConnection("ciscs-admin", async (conn) => {
      const invRes = await conn.execute<InvSummaryRow>(
        `SELECT NVL(alkad_admin.calculate_inventory_value(), 0) AS TOTAL_UNITS,
                (SELECT COUNT(*) FROM alkad_admin.vw_inventory_status) AS TOTAL_INGREDIENTS,
                (SELECT COUNT(*) FROM alkad_admin.vw_low_stock) AS LOW_STOCK_COUNT
           FROM DUAL`,
      );

      const salesRes = await conn.execute<SalesSummaryRow>(
        `SELECT NVL(SUM(TotalOrders), 0) AS TOTAL_ORDERS,
                NVL(SUM(DailyRevenue), 0) AS TOTAL_REVENUE
           FROM alkad_admin.vw_daily_sales`,
      );

      const inv = invRes.rows?.[0];
      const sales = salesRes.rows?.[0];

      return {
        totalInventoryUnits: inv?.TOTAL_UNITS ?? 0,
        totalIngredients: inv?.TOTAL_INGREDIENTS ?? 0,
        lowStockCount: inv?.LOW_STOCK_COUNT ?? 0,
        totalOrders: sales?.TOTAL_ORDERS ?? 0,
        totalRevenue: sales?.TOTAL_REVENUE ?? 0,
      };
    });

    return NextResponse.json(summary);
  } catch (err) {
    return handleOracleError(err);
  }
}
