"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Package, Plus, RefreshCw, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { AlertBanner } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, SearchInput } from "@/components/ui/input";
import type { IngredientItem, SupplierSummary } from "@/types/ciscs";

async function fetchIngredients(
  search: string,
  lowStockOnly: boolean,
  sort: string,
): Promise<IngredientItem[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (lowStockOnly) params.set("lowStockOnly", "true");
  if (sort) params.set("sort", sort);

  const res = await fetch(`/api/ingredients?${params.toString()}`);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Failed to fetch ingredients");
  }
  return res.json();
}

async function fetchSuppliers(): Promise<SupplierSummary[]> {
  const res = await fetch("/api/suppliers");
  if (!res.ok) throw new Error("Failed to fetch suppliers");
  return res.json();
}

export default function InventoryPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [sort, setSort] = useState("NAME");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [restockQty, setRestockQty] = useState("10");
  const [restockError, setRestockError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newStock, setNewStock] = useState("25");
  const [newThreshold, setNewThreshold] = useState("10");
  const [newSupplierId, setNewSupplierId] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const ingredientsQuery = useQuery({
    queryKey: ["ingredients", search, lowStockOnly, sort],
    queryFn: () => fetchIngredients(search, lowStockOnly, sort),
  });

  const suppliersQuery = useQuery({
    queryKey: ["suppliers"],
    queryFn: fetchSuppliers,
  });

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["ingredients"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard-analytics"] });
    void queryClient.invalidateQueries({ queryKey: ["audit-log"] });
  };

  const restockMutation = useMutation({
    mutationFn: async (payload: { id: number; quantity: number }) => {
      const res = await fetch(`/api/ingredients/${payload.id}/restock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: payload.quantity }),
      });
      const body = (await res.json()) as {
        newStock?: number;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(body.message ?? "Restock failed");
      }
      return body;
    },
    onSuccess: (data) => {
      setRestockError(null);
      setBannerSuccess(`Ingredient restocked. New stock: ${data.newStock ?? ""}`);
      invalidateAll();
    },
    onError: (err) => {
      setBannerSuccess(null);
      setRestockError(err instanceof Error ? err.message : "Restock failed");
    },
  });

  const bulkRestockMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ingredients/bulk-restock", {
        method: "POST",
      });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok) {
        throw new Error(body.message ?? "Bulk restock failed");
      }
      return body;
    },
    onSuccess: () => {
      setRestockError(null);
      setBannerSuccess(
        "Executed bulk_update_low_stock (+50 units added to all low-stock items).",
      );
      invalidateAll();
    },
    onError: (err) => {
      setRestockError(
        err instanceof Error ? err.message : "Bulk restock failed",
      );
    },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          stock: Number(newStock),
          minThreshold: Number(newThreshold),
          supplierId: newSupplierId ? Number(newSupplierId) : null,
        }),
      });
      const body = (await res.json()) as {
        ingredientId?: number;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(body.message ?? "Failed to create ingredient");
      }
      return body;
    },
    onSuccess: (data) => {
      setAddError(null);
      setModalOpen(false);
      setNewName("");
      setNewStock("25");
      setNewThreshold("10");
      setNewSupplierId("");
      setBannerSuccess(`Created ingredient #${data.ingredientId ?? ""}`);
      invalidateAll();
    },
    onError: (err) => {
      setAddError(
        err instanceof Error ? err.message : "Failed to create ingredient",
      );
    },
  });

  const ingredients = ingredientsQuery.data ?? [];
  const selectedItem =
    ingredients.find((item) => item.ingredientId === selectedId) ?? null;

  const handleRestockSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedItem) return;
    setRestockError(null);
    restockMutation.mutate({
      id: selectedItem.ingredientId,
      quantity: Number(restockQty),
    });
  };

  const handleAddSubmit = (event: FormEvent) => {
    event.preventDefault();
    setAddError(null);
    addMutation.mutate();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-normal tracking-tight text-foreground">
            Inventory Explorer
          </h1>
          <p className="text-sm text-muted-foreground">
            Select an ingredient to inspect spoilage risk and restock stock
            levels.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => bulkRestockMutation.mutate()}
            disabled={bulkRestockMutation.isPending}
          >
            <RefreshCw className="size-4" />
            <span>Bulk Restock Low Stock</span>
          </Button>
          <Button
            onClick={() => {
              setAddError(null);
              setModalOpen(true);
            }}
          >
            <Plus className="size-4" />
            <span>New Ingredient</span>
          </Button>
        </div>
      </div>

      {bannerSuccess ? (
        <AlertBanner variant="success" message={bannerSuccess} />
      ) : null}

      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-md">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder="Search ingredient by name..."
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 border border-border bg-card px-3 py-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="accent-primary"
            />
            <span>Low stock only</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 border border-border bg-card px-3 text-sm text-foreground outline-none"
            >
              <option value="NAME">Name</option>
              <option value="STOCK">Lowest Stock</option>
              <option value="THRESHOLD">Highest Threshold</option>
              <option value="RISK">Low Stock First</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 overflow-x-auto border border-border bg-card">
          <div className="grid grid-cols-[minmax(0,1.4fr)_1fr_6rem_6rem_7rem] gap-3 border-b border-border px-3 py-2.5 text-xs font-medium text-muted-foreground">
            <span>Ingredient</span>
            <span>Supplier</span>
            <span className="text-right">Stock</span>
            <span className="text-right">Threshold</span>
            <span className="text-right">Status</span>
          </div>

          {ingredientsQuery.isLoading ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              Loading inventory...
            </div>
          ) : ingredients.length > 0 ? (
            ingredients.map((item) => {
              const isSelected = selectedId === item.ingredientId;
              return (
                <button
                  key={item.ingredientId}
                  type="button"
                  onClick={() => {
                    setRestockError(null);
                    setSelectedId(item.ingredientId);
                  }}
                  className={`grid w-full cursor-pointer grid-cols-[minmax(0,1.4fr)_1fr_6rem_6rem_7rem] items-center gap-3 border-b border-border px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 hover:bg-muted/70 ${
                    isSelected ? "bg-muted" : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Package className="size-4 shrink-0 text-primary" />
                    <span className="truncate font-medium text-foreground">
                      {item.name}
                    </span>
                  </span>
                  <span className="truncate text-muted-foreground">
                    {item.supplierName}
                  </span>
                  <span className="text-right tabular-nums text-foreground">
                    {item.currentStock}
                  </span>
                  <span className="text-right tabular-nums text-muted-foreground">
                    {item.minThreshold}
                  </span>
                  <span className="text-right">
                    <span
                      className={
                        item.stockStatus === "LOW STOCK"
                          ? "border border-destructive/60 bg-destructive/15 px-2 py-0.5 text-xs text-red-300"
                          : "border border-primary/50 bg-primary/15 px-2 py-0.5 text-xs text-primary"
                      }
                    >
                      {item.stockStatus === "LOW STOCK" ? "Low stock" : "OK"}
                    </span>
                  </span>
                </button>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No matching ingredients found.
            </div>
          )}
        </div>

        {selectedItem ? (
          <aside className="w-full shrink-0 border border-border bg-card p-4 lg:w-72">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Properties
              </span>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close properties panel"
                className="flex size-7 cursor-pointer items-center justify-center border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <dl className="mt-4 flex flex-col gap-3 border-b border-border pb-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Ingredient</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {selectedItem.name}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <dt className="text-muted-foreground">Stock</dt>
                  <dd className="mt-0.5 tabular-nums text-foreground">
                    {selectedItem.currentStock}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Threshold</dt>
                  <dd className="mt-0.5 tabular-nums text-foreground">
                    {selectedItem.minThreshold}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-muted-foreground">Supplier</dt>
                <dd className="mt-0.5 text-foreground">
                  {selectedItem.supplierName}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Spoilage Risk</dt>
                <dd className="mt-1">
                  <span
                    className={
                      selectedItem.spoilageRisk === "HIGH RISK"
                        ? "border border-destructive/60 bg-destructive/15 px-2 py-0.5 text-xs text-red-300"
                        : "border border-primary/50 bg-primary/15 px-2 py-0.5 text-xs text-primary"
                    }
                  >
                    {selectedItem.spoilageRisk === "HIGH RISK"
                      ? "High risk"
                      : "Low risk"}
                  </span>
                </dd>
              </div>
            </dl>

            <form
              onSubmit={handleRestockSubmit}
              className="mt-4 flex flex-col gap-3"
            >
              <Input
                id="restock-qty"
                label="Add Stock Quantity"
                type="number"
                step="0.01"
                value={restockQty}
                onChange={(e) => setRestockQty(e.target.value)}
                required
              />
              {restockError ? <AlertBanner message={restockError} /> : null}
              <Button
                type="submit"
                disabled={restockMutation.isPending}
                className="w-full"
              >
                {restockMutation.isPending ? "Restocking..." : "Restock Item"}
              </Button>
            </form>
          </aside>
        ) : null}
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md border border-border bg-card p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-medium text-foreground">
                New Ingredient
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="flex size-7 cursor-pointer items-center justify-center border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={handleAddSubmit}
              className="mt-4 flex flex-col gap-3"
            >
              <Input
                id="ing-name"
                label="Ingredient Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Olive Oil"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="ing-stock"
                  label="Initial Stock"
                  type="number"
                  step="0.01"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  required
                />
                <Input
                  id="ing-threshold"
                  label="Min Threshold"
                  type="number"
                  step="0.01"
                  value={newThreshold}
                  onChange={(e) => setNewThreshold(e.target.value)}
                  required
                />
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-foreground">
                  Supplier
                </span>
                <select
                  value={newSupplierId}
                  onChange={(e) => setNewSupplierId(e.target.value)}
                  className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none"
                >
                  <option value="">Unassigned</option>
                  {(suppliersQuery.data ?? []).map((s) => (
                    <option key={s.supplierId} value={s.supplierId}>
                      {s.supplierName}
                    </option>
                  ))}
                </select>
              </label>
              {addError ? <AlertBanner message={addError} /> : null}
              <div className="mt-2 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={addMutation.isPending}>
                  {addMutation.isPending ? "Saving..." : "Create Ingredient"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
