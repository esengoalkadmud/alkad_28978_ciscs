"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Database, Menu, X } from "lucide-react";
import { useState } from "react";
import { NavElements } from "@/components/nav/items";
import { Logo } from "@/components/nav/logo";
import type { HealthResponse } from "@/types/ciscs";

async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch("/api/health");
  if (!res.ok) {
    throw new Error("PDB disconnected");
  }
  return res.json();
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, isError } = useQuery({
    queryKey: ["oracle-health"],
    queryFn: fetchHealth,
    retry: false,
  });

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            className="flex size-8 items-center justify-center border border-border bg-background text-foreground hover:bg-muted md:hidden"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
          <div className="flex items-center gap-2 border border-border bg-background px-2.5 py-1 text-xs">
            <Database
              className={
                isError
                  ? "size-3.5 text-red-400"
                  : data?.ok
                    ? "size-3.5 text-primary"
                    : "size-3.5 text-muted-foreground"
              }
            />
            <span className="font-medium text-foreground">
              {isError
                ? "Oracle offline"
                : data
                  ? `${data.pdb} (${data.user})`
                  : "Connecting to PDB..."}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <img
            src="/avatar.png"
            alt="Alkad Avatar"
            className="size-8 rounded-full border border-border bg-muted object-cover"
          />
          <span className="hidden text-sm font-medium sm:inline">
            ALKAD (28978)
          </span>
          <ChevronDown
            className="size-4 text-muted-foreground"
            strokeWidth={1.8}
          />
        </div>
      </header>
      {mobileOpen ? (
        <div className="border-b border-border bg-card md:hidden">
          <div className="border-b border-border px-4 py-3">
            <Logo />
          </div>
          <div onClick={() => setMobileOpen(false)}>
            <NavElements />
          </div>
        </div>
      ) : null}
    </>
  );
}
