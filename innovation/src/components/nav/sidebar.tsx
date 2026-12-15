import { StockHealth } from "@/components/stock-health";
import { Logo } from "@/components/nav/logo";
import { NavElements } from "@/components/nav/items";

export function Sidebar() {
  return (
    <aside
      data-slot="sidebar"
      className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r border-border bg-card text-foreground md:flex"
    >
      <div className="flex h-16 items-center border-b border-border px-4">
        <Logo />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        <NavElements />
      </div>
      <div className="p-2">
        <div className="h-px bg-border" />
        <div className="mt-2">
          <StockHealth />
        </div>
      </div>
    </aside>
  );
}
