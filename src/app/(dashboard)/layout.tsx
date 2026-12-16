import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { DashboardNav } from "@/components/dashboard/sidebar";
import { DashboardMain } from "@/components/dashboard/dashboard-main";
import { StudioTour } from "@/components/dashboard/studio-tour";

async function DashboardGuard({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#101a45] text-xs font-bold text-[#ffc46b] shadow-xs">
              S40
            </div>
            <span className="text-sm font-bold tracking-tight text-foreground">
              SS40 Card Studio
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {session.user.name} · {session.user.email}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <DashboardNav />
        <DashboardMain>{children}</DashboardMain>
      </div>
      <StudioTour userId={session.user.id} />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading studio...
        </div>
      }
    >
      <DashboardGuard>{children}</DashboardGuard>
    </Suspense>
  );
}
