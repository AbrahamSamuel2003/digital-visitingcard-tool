"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  PlusSquare,
  UserCircle,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/cards", label: "My Cards", icon: CreditCard, exact: true },
  {
    href: "/dashboard/cards/create",
    label: "Create Card",
    icon: PlusSquare,
    exact: false,
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: UserCircle,
    exact: false,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
    exact: false,
  },
];

export function DashboardNav() {
  const pathname = usePathname();
  const isStudioEditor =
    pathname.startsWith("/dashboard/cards/") && pathname.endsWith("/edit");

  return (
    <nav
      className={cn(
        "sticky top-16 z-30 flex gap-1.5 overflow-x-auto border-b border-border bg-card px-4 py-2 sm:px-6 lg:h-[calc(100vh-4rem)] lg:shrink-0 lg:self-start lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r",
        isStudioEditor
          ? "lg:w-20 lg:px-1.5 lg:py-4 lg:gap-2"
          : "lg:w-48 lg:px-3 lg:py-5 lg:gap-1.5"
      )}
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex whitespace-nowrap rounded-lg font-medium transition-colors",
              isStudioEditor
                ? "items-center gap-2 px-3 py-2 text-xs lg:flex-col lg:justify-center lg:gap-1 lg:px-1.5 lg:py-2.5 lg:text-[10px] lg:leading-tight lg:text-center"
                : "items-center gap-2.5 px-3 py-2 text-sm",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className={isStudioEditor ? "lg:whitespace-normal" : ""}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
