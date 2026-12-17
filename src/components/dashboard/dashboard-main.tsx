"use client";

import { usePathname } from "next/navigation";

export function DashboardMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStudioEditor =
    pathname.startsWith("/dashboard/cards/") && pathname.endsWith("/edit");

  if (isStudioEditor) {
    return <main className="flex-1 min-w-0 overflow-hidden p-0">{children}</main>;
  }

  return (
    <main className="min-w-0 w-full flex-1 overflow-x-clip p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8">
      <div className="mx-auto w-full min-w-0 max-w-7xl">{children}</div>
    </main>
  );
}

