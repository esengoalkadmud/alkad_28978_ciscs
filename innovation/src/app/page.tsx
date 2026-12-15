"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  ShoppingBag,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertBanner } from "@/components/ui/alert";
import type {
  AuditLogEntry,
  DashboardSummary,
  IngredientItem,
  SalesAnalyticsPoint,
} from "@/types/ciscs";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export default function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => fetchJson<DashboardSummary>("/api/dashboard/summary"),
  });

  const analyticsQuery = useQuery({
    queryKey: ["dashboard-analytics"],
    queryFn: () =>
      fetchJson<{
        sales: SalesAnalyticsPoint[];
        inventory: IngredientItem[];
      }>("/api/dashboard/analytics"),
  });

  const auditQuery = useQuery({
    queryKey: ["audit-log", "ALL", "ALL"],
    queryFn: () => fetchJson<AuditLogEntry[]>("/api/audit-log"),
  });

  const summary = summaryQuery.data;
  const sales = analyticsQuery.data?.sales ?? [];
  const inventory = analyticsQuery.data?.inventory ?? [];
  const recentAudit = (auditQuery.data ?? []).slice(0, 10);

  const error =
    summaryQuery.error || analyticsQuery.error || auditQuery.error;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-normal tracking-tight text-foreground">
          Operations Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Live metrics read from CISCS views and PL/SQL functions on{" "}
          <span className="text-foreground">alkad_28978_ciscs_db</span>.
        </p>
      </div>

      {error ? (
        <AlertBanner
          message={error instanceof Error ? error.message : "Failed to load dashboard"}
        />
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Inventory Units"
          value={
            summary ? summary.totalInventoryUnits.toLocaleString() : "--"
          }
          icon={Boxes}
        />
        <KpiCard
          label="Low-Stock Alerts"
          value={summary ? String(summary.lowStockCount) : "--"}
          icon={AlertTriangle}
          highlight={Boolean(summary && summary.lowStockCount > 0)}
        />
        <KpiCard
          label="Total Orders"
          value={summary ? summary.totalOrders.toLocaleString() : "--"}
          icon={ShoppingBag}
        />
        <KpiCard
          label="Total Revenue"
          value={
            summary
              ? summary.totalRevenue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : "--"
          }
          icon={DollarSign}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-sm font-medium text-foreground">
              Daily Revenue and Running Total
            </h2>
            <span className="text-xs text-muted-foreground">
              vw_sales_analytics
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sales}>
                <CartesianGrid stroke="#242424" strokeDasharray="3 3" />
                <XAxis dataKey="orderDate" stroke="#a3a3a3" fontSize={12} />
                <YAxis stroke="#a3a3a3" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090909",
                    borderColor: "#242424",
                    color: "#ffffff",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="dailyRevenue"
                  name="Daily Revenue"
                  stroke="#0ee09a"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="runningTotal"
                  name="Running Total"
                  stroke="#a3a3a3"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-sm font-medium text-foreground">
              Current Stock vs Minimum Threshold
            </h2>
            <span className="text-xs text-muted-foreground">
              vw_inventory_status
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventory}>
                <CartesianGrid stroke="#242424" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
                <YAxis stroke="#a3a3a3" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090909",
                    borderColor: "#242424",
                    color: "#ffffff",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="currentStock"
                  name="Current Stock"
                  fill="#0ee09a"
                />
                <Bar
                  dataKey="minThreshold"
                  name="Min Threshold"
                  fill="#525252"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-medium text-foreground">
            Recent Audit Log Activity
          </h2>
          <span className="text-xs text-muted-foreground">
            Latest 10 trigger records
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                <th className="px-4 py-2.5">ID</th>
                <th className="px-4 py-2.5">Timestamp</th>
                <th className="px-4 py-2.5">Table</th>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">Details</th>
              </tr>
            </thead>
            <tbody>
              {recentAudit.length > 0 ? (
                recentAudit.map((row) => (
                  <tr
                    key={row.auditId}
                    className="border-b border-border last:border-b-0 hover:bg-muted/40"
                  >
                    <td className="px-4 py-2.5 tabular-nums text-muted-foreground">
                      {row.auditId}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-muted-foreground">
                      {row.actionDate}
                    </td>
                    <td className="px-4 py-2.5 font-medium">
                      {row.tableAffected}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={
                          row.actionType === "LOW STOCK"
                            ? "border border-destructive/60 bg-destructive/15 px-2 py-0.5 text-xs text-red-300"
                            : "border border-primary/50 bg-primary/15 px-2 py-0.5 text-xs text-primary"
                        }
                      >
                        {row.actionType}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-foreground">
                      {row.details}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-muted-foreground"
                  >
                    No audit log entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <Icon
          className={
            highlight ? "size-4 text-red-400" : "size-4 text-primary"
          }
        />
      </div>
      <p className="mt-3 text-2xl font-medium tracking-tight text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}
