"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AlertBanner } from "@/components/ui/alert";
import type { AuditLogEntry } from "@/types/ciscs";

async function fetchAuditLog(
  table: string,
  action: string,
): Promise<AuditLogEntry[]> {
  const params = new URLSearchParams();
  if (table !== "ALL") params.set("table", table);
  if (action !== "ALL") params.set("action", action);

  const res = await fetch(`/api/audit-log?${params.toString()}`);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Failed to fetch audit log");
  }
  return res.json();
}

export default function AuditPage() {
  const [table, setTable] = useState("ALL");
  const [action, setAction] = useState("ALL");

  const auditQuery = useQuery({
    queryKey: ["audit-log", table, action],
    queryFn: () => fetchAuditLog(table, action),
  });

  const rows = auditQuery.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-normal tracking-tight text-foreground">
            Audit Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time log populated by{" "}
            <span className="text-foreground">trg_log_new_order</span> and{" "}
            <span className="text-foreground">trg_log_low_stock</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Table</span>
            <select
              value={table}
              onChange={(e) => setTable(e.target.value)}
              className="h-10 border border-border bg-card px-3 text-sm text-foreground outline-none"
            >
              <option value="ALL">All tables</option>
              <option value="Orders">Orders</option>
              <option value="Ingredients">Ingredients</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Action</span>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="h-10 border border-border bg-card px-3 text-sm text-foreground outline-none"
            >
              <option value="ALL">All actions</option>
              <option value="INSERT">INSERT</option>
              <option value="LOW STOCK">LOW STOCK</option>
            </select>
          </label>
        </div>
      </div>

      {auditQuery.error ? (
        <AlertBanner
          message={
            auditQuery.error instanceof Error
              ? auditQuery.error.message
              : "Failed to load audit log"
          }
        />
      ) : null}

      <div className="overflow-x-auto border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs font-medium text-muted-foreground">
              <th className="px-4 py-2.5">Audit ID</th>
              <th className="px-4 py-2.5">Action Date</th>
              <th className="px-4 py-2.5">Table</th>
              <th className="px-4 py-2.5">Action Type</th>
              <th className="px-4 py-2.5">Details</th>
            </tr>
          </thead>
          <tbody>
            {auditQuery.isLoading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Loading audit log...
                </td>
              </tr>
            ) : rows.length > 0 ? (
              rows.map((row) => (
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
                  <td className="px-4 py-2.5 font-medium text-foreground">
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
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No audit log entries match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
