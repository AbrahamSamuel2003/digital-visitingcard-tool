"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  PlusSquare,
  Plus,
  UserCircle,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true, tourId: "overview" },
  { href: "/dashboard/cards", label: "My Cards", icon: CreditCard, exact: true, tourId: "cards" },
  {
    href: "/dashboard/cards/create",
    label: "Create Card",
    icon: PlusSquare,
    exact: false,
    tourId: "create",
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: UserCircle,
    exact: false,
    tourId: "profile",
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
    exact: false,
    tourId: "settings",
  },
];

export function DashboardNav() {
  const pathname = usePathname();
  const isStudioEditor =
    pathname.startsWith("/dashboard/cards/") && pathname.endsWith("/edit");

  return (
    <>
      {/* Desktop Left Sidebar */}
      <nav
        className={cn(
          "sticky top-16 z-30 hidden lg:flex h-[calc(100vh-4rem)] shrink-0 self-start flex-col overflow-y-auto border-r border-border bg-card",
          isStudioEditor
            ? "w-20 px-1.5 py-4 gap-2"
            : "w-48 px-3 py-5 gap-1.5"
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
              data-tour-module={item.tourId}
              className={cn(
                "flex rounded-lg font-medium transition-colors",
                isStudioEditor
                  ? "flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[10px] leading-tight text-center"
                  : "items-center gap-2.5 px-3 py-2 text-sm whitespace-nowrap",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className={isStudioEditor ? "whitespace-normal" : ""}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile Bottom Navigation Bar (hidden inside full-bleed Card Studio Editor) */}
      {!isStudioEditor && (
        <nav
          aria-label="Dashboard navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-6px_rgba(15,23,42,0.1)] lg:hidden"
        >
          <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
            {/* Left 2 Tabs: Overview, My Cards */}
            {NAV_ITEMS.slice(0, 2).map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour-module={item.tourId}
                  className="relative flex h-full flex-col items-center justify-center gap-1"
                >
                  <span
                    className={cn(
                      "absolute top-0 h-[2.5px] w-6 rounded-full transition-all",
                      active ? "bg-primary opacity-100" : "opacity-0"
                    )}
                  />
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] transition-colors",
                      active
                        ? "text-primary stroke-[2.3]"
                        : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[10px] leading-none transition-colors",
                      active
                        ? "font-bold text-primary"
                        : "font-medium text-muted-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}

            {/* Center Elevated Create Card FAB */}
            <div className="flex items-center justify-center">
              <Link
                href="/dashboard/cards/create"
                aria-label="Create Card"
                data-tour-module="create"
                className={cn(
                  "flex h-13 w-13 -translate-y-3.5 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25 ring-4 ring-background transition-transform active:scale-95",
                  pathname.startsWith("/dashboard/cards/create") &&
                    "bg-blue-700"
                )}
              >
                <Plus className="h-6 w-6 stroke-[2.4]" />
              </Link>
            </div>

            {/* Right 2 Tabs: Profile, Settings */}
            {NAV_ITEMS.slice(3, 5).map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour-module={item.tourId}
                  className="relative flex h-full flex-col items-center justify-center gap-1"
                >
                  <span
                    className={cn(
                      "absolute top-0 h-[2.5px] w-6 rounded-full transition-all",
                      active ? "bg-primary opacity-100" : "opacity-0"
                    )}
                  />
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] transition-colors",
                      active
                        ? "text-primary stroke-[2.3]"
                        : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[10px] leading-none transition-colors",
                      active
                        ? "font-bold text-primary"
                        : "font-medium text-muted-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
