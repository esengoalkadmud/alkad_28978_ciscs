"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, Truck, X } from "lucide-react";
import { useState } from "react";
import { AlertBanner } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { SupplierSummary } from "@/types/ciscs";

async function fetchSuppliers(): Promise<SupplierSummary[]> {
  const res = await fetch("/api/suppliers");
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Failed to load suppliers");
  }
  return res.json();
}

export default function SuppliersPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const suppliersQuery = useQuery({
    queryKey: ["suppliers"],
    queryFn: fetchSuppliers,
  });

  const deleteMutation = useMutation({
    mutationFn: async (supplierId: number) => {
      const res = await fetch(`/api/suppliers/${supplierId}`, {
        method: "DELETE",
      });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok) {
        throw new Error(body.message ?? "Delete denied");
      }
      return body;
    },
    onSuccess: () => {
      setErrorMsg(null);
      setSuccessMsg("Supplier deleted.");
      setSelectedId(null);
      void queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
    onError: (err) => {
      setSuccessMsg(null);
      setErrorMsg(
        err instanceof Error ? err.message : "Delete denied by Oracle trigger",
      );
    },
  });

  const suppliers = suppliersQuery.data ?? [];
  const selectedSupplier =
    suppliers.find((s) => s.supplierId === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-normal tracking-tight text-foreground">
          Suppliers & Restriction Rule
        </h1>
        <p className="text-sm text-muted-foreground">
          Active suppliers are protected by{" "}
          <span className="text-foreground">trg_prevent_supplier_delete</span>{" "}
          (ORA-20001).
        </p>
      </div>

      {errorMsg ? <AlertBanner message={errorMsg} /> : null}
      {successMsg ? (
        <AlertBanner variant="success" message={successMsg} />
      ) : null}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 overflow-x-auto border border-border bg-card">
          <div className="grid grid-cols-[5rem_minmax(0,1fr)_9rem] gap-3 border-b border-border px-3 py-2.5 text-xs font-medium text-muted-foreground">
            <span>ID</span>
            <span>Supplier Name</span>
            <span className="text-right">Linked Items</span>
          </div>

          {suppliersQuery.isLoading ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              Loading suppliers...
            </div>
          ) : suppliers.length > 0 ? (
            suppliers.map((sup) => {
              const isSelected = selectedId === sup.supplierId;
              return (
                <button
                  key={sup.supplierId}
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setSelectedId(sup.supplierId);
                  }}
                  className={`grid w-full cursor-pointer grid-cols-[5rem_minmax(0,1fr)_9rem] items-center gap-3 border-b border-border px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 hover:bg-muted/70 ${
                    isSelected ? "bg-muted" : ""
                  }`}
                >
                  <span className="tabular-nums text-muted-foreground">
                    #{sup.supplierId}
                  </span>
                  <span className="flex min-w-0 items-center gap-2">
                    <Truck className="size-4 shrink-0 text-primary" />
                    <span className="truncate font-medium text-foreground">
                      {sup.supplierName}
                    </span>
                  </span>
                  <span className="text-right tabular-nums text-foreground">
                    {sup.ingredientCount}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No suppliers found.
            </div>
          )}
        </div>

        {selectedSupplier ? (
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
                <dt className="text-muted-foreground">Supplier Name</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {selectedSupplier.supplierName}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Supplier ID</dt>
                <dd className="mt-0.5 tabular-nums text-foreground">
                  #{selectedSupplier.supplierId}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Linked Ingredients</dt>
                <dd className="mt-0.5 tabular-nums text-foreground">
                  {selectedSupplier.ingredientCount}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2">
              <Button
                variant="destructive"
                onClick={() => deleteMutation.mutate(selectedSupplier.supplierId)}
                disabled={deleteMutation.isPending}
                className="w-full"
              >
                <Trash2 className="size-4" />
                <span>
                  {deleteMutation.isPending ? "Attempting..." : "Delete Supplier"}
                </span>
              </Button>
              <p className="text-xs text-muted-foreground">
                Deleting a supplier with linked ingredients is blocked by the
                Phase VI database trigger.
              </p>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
