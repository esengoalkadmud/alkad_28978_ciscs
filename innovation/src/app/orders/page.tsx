"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { type FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MenuItem, OrderDetailRow } from "@/types/ciscs";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Request failed");
  }
  return res.json();
}

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [selectedMenuId, setSelectedMenuId] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const menuQuery = useQuery({
    queryKey: ["menu-items"],
    queryFn: () => fetchJson<MenuItem[]>("/api/menu-items"),
  });

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: () => fetchJson<OrderDetailRow[]>("/api/orders"),
  });

  const menuItems = menuQuery.data ?? [];
  const activeMenuId =
    selectedMenuId || (menuItems[0] ? String(menuItems[0].menuItemId) : "");
  const activeItem = menuItems.find(
    (m) => String(m.menuItemId) === activeMenuId,
  );
  const previewTotal =
    activeItem && Number(quantity) > 0
      ? (activeItem.price * Number(quantity)).toFixed(2)
      : "0.00";

  const orderMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menuItemId: Number(activeMenuId),
          quantity: Number(quantity),
        }),
      });
      const body = (await res.json()) as {
        orderId?: number;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(body.message ?? "Order failed");
      }
      return body;
    },
    onSuccess: (data) => {
      setErrorMsg(null);
      setSuccessMsg(
        `Order #${data.orderId ?? ""} placed. Stock deducted and Audit_Log updated.`,
      );
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["ingredients"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard-analytics"] });
      void queryClient.invalidateQueries({ queryKey: ["audit-log"] });
    },
    onError: (err) => {
      setSuccessMsg(null);
      setErrorMsg(err instanceof Error ? err.message : "Order failed");
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    orderMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-normal tracking-tight text-foreground">
          Point of Sale & Orders
        </h1>
        <p className="text-sm text-muted-foreground">
          Calls <span className="text-foreground">sp_place_order</span> to
          record sales, deduct ingredient stock, and fire audit triggers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="border border-border bg-card p-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <ShoppingBag className="size-4 text-primary" />
            <h2 className="text-sm font-medium text-foreground">
              Place New Order
            </h2>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-4 flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">
                Menu Item <span className="text-primary">*</span>
              </span>
              <select
                value={activeMenuId}
                onChange={(e) => setSelectedMenuId(e.target.value)}
                required
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none"
              >
                {menuItems.map((item) => (
                  <option key={item.menuItemId} value={item.menuItemId}>
                    {item.name} ({item.price.toFixed(2)})
                  </option>
                ))}
              </select>
            </label>

            <Input
              id="order-qty"
              label="Quantity"
              type="number"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />

            <div className="flex items-center justify-between border border-border bg-background px-3 py-2.5 text-sm">
              <span className="text-muted-foreground">Estimated Total</span>
              <span className="font-medium tabular-nums text-primary">
                {previewTotal}
              </span>
            </div>

            {errorMsg ? <AlertBanner message={errorMsg} /> : null}
            {successMsg ? (
              <AlertBanner variant="success" message={successMsg} />
            ) : null}

            <Button
              type="submit"
              disabled={!activeMenuId || orderMutation.isPending}
            >
              {orderMutation.isPending ? "Processing..." : "Place Order"}
            </Button>
          </form>
        </div>

        <div className="min-w-0 border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-medium text-foreground">
              Recent Order Details
            </h2>
            <span className="text-xs text-muted-foreground">
              vw_order_details
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-2.5">Order ID</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Menu Item</th>
                  <th className="px-4 py-2.5">Ingredient</th>
                  <th className="px-4 py-2.5 text-right">Quantity</th>
                </tr>
              </thead>
              <tbody>
                {(ordersQuery.data ?? []).length > 0 ? (
                  (ordersQuery.data ?? []).map((row, idx) => (
                    <tr
                      key={`${row.orderId}-${row.ingredient}-${idx}`}
                      className="border-b border-border last:border-b-0 hover:bg-muted/40"
                    >
                      <td className="px-4 py-2.5 font-medium tabular-nums text-foreground">
                        #{row.orderId}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-muted-foreground">
                        {row.orderDate}
                      </td>
                      <td className="px-4 py-2.5 text-foreground">
                        {row.menuItem}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {row.ingredient}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                        {row.quantity}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-muted-foreground"
                    >
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
