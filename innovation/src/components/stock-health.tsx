"use client";

import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import type { DashboardSummary } from "@/types/ciscs";

async function fetchSummary(): Promise<DashboardSummary> {
  const res = await fetch("/api/dashboard/summary");
  if (!res.ok) {
    throw new Error("Failed to load stock summary");
  }
  return res.json();
}

export function StockHealth() {
  const { data } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: fetchSummary,
  });

  const total = data?.totalIngredients ?? 0;
  const low = data?.lowStockCount ?? 0;
  const healthy = Math.max(0, total - low);
  const percentage = total > 0 ? (healthy / total) * 100 : 100;

  return (
    <div className="flex flex-col gap-y-2 rounded-md border border-border px-2 py-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">Stock Health</p>
        <span className="text-xs text-muted-foreground tabular-nums">
          {percentage.toFixed(1)}%
        </span>
      </div>
      <Progress value={percentage} className="my-1" />
      <p className="text-xs text-muted-foreground">
        {data ? `${healthy} of ${total} ingredients OK` : "Loading PDB metrics"}
      </p>
    </div>
  );
}
