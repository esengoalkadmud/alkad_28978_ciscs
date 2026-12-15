"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShieldAlert,
  ShoppingBag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Inventory", url: "/inventory", icon: Package },
  { title: "Orders / POS", url: "/orders", icon: ShoppingBag },
  { title: "Suppliers", url: "/suppliers", icon: Truck },
  { title: "Audit Log", url: "/audit", icon: ShieldAlert },
];

export function NavElements() {
  const pathname = usePathname();

  return (
    <div className="relative flex w-full min-w-0 flex-col p-2">
      <div className="flex h-8 shrink-0 items-center px-2 text-xs font-medium text-muted-foreground">
        Navigation
      </div>
      <ul className="flex w-full min-w-0 flex-col gap-0.5 text-sm">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.url;
          return (
            <li key={item.title} className="relative">
              <Link
                href={item.url}
                data-active={active}
                className={cn(
                  "flex h-10 w-full items-center gap-2 overflow-hidden p-2 text-left text-sm outline-none hover:bg-muted/60 hover:text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
                  "relative data-[active=true]:bg-primary/15 data-[active=true]:font-medium data-[active=true]:text-primary data-[active=true]:before:absolute data-[active=true]:before:inset-y-0 data-[active=true]:before:left-0 data-[active=true]:before:w-0.5 data-[active=true]:before:bg-primary",
                )}
              >
                <Icon strokeWidth={1.8} />
                <span>{item.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
