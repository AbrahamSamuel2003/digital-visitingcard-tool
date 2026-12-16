import Link from "next/link";
import { PlusSquare, UserCircle, ExternalLink, Layers, FileEdit, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardsEmptyIllustration } from "@/components/cards/cards-empty-illustration";

const STATUS_BADGE_STYLES: Record<string, string> = {
  PUBLISHED: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  DRAFT: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  ARCHIVED: "bg-slate-500/10 text-slate-600 border-slate-500/20",
};

export default async function DashboardPage() {
  const session = await getServerSession();
  const userId = session!.user.id;

  const [cards, profileCount] = await Promise.all([
    db.visitingCard.findMany({
      where: { userId },
      select: {
        id: true,
        cardName: true,
        publicId: true,
        status: true,
        template: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.userProfile.count({ where: { userId } }),
  ]);

  const totalCards = cards.length;
  const draftCards = cards.filter((c) => c.status === "DRAFT").length;
  const publishedCards = cards.filter((c) => c.status === "PUBLISHED").length;
  const firstPublished = cards.find((c) => c.status === "PUBLISHED");

  const stats = [
    {
      label: "Total Cards",
      value: totalCards,
      icon: Layers,
      accent: "text-primary bg-primary/10",
      valueClass: "text-foreground",
    },
    {
      label: "Digital Profiles",
      value: profileCount,
      icon: UserCircle,
      accent: "text-sky-600 bg-sky-500/10",
      valueClass: "text-foreground",
    },
    {
      label: "Draft Cards",
      value: draftCards,
      icon: FileEdit,
      accent: "text-amber-600 bg-amber-500/10",
      valueClass: "text-foreground",
    },
    {
      label: "Published",
      value: publishedCards,
      icon: CheckCircle2,
      accent: "text-emerald-600 bg-emerald-500/10",
      valueClass: "text-accent",
    },
  ];

  return (
    <div className="space-y-5 pb-4 sm:space-y-8 sm:pb-0">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Overview
          </h1>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Manage your visiting cards, digital profiles, and dynamic QR codes.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
          <Link href="/dashboard/profile" className="w-full sm:w-auto">
            <Button variant="outline" size="sm" className="h-10 w-full sm:h-9 sm:w-auto">
              <UserCircle className="h-4 w-4 shrink-0" />
              <span>Edit Profile</span>
            </Button>
          </Link>
          <Link href="/dashboard/cards/create" className="w-full sm:w-auto">
            <Button size="sm" className="h-10 w-full sm:h-9 sm:w-auto">
              <PlusSquare className="h-4 w-4 shrink-0" />
              <span>New Card</span>
            </Button>
          </Link>
          {firstPublished && (
            <Link
              href={`/card/${firstPublished.publicId}`}
              target="_blank"
              className="col-span-2 w-full sm:col-span-1 sm:w-auto"
            >
              <Button variant="outline" size="sm" className="h-10 w-full sm:h-9 sm:w-auto">
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span>View Digital Profile</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Overview Statistics: 2x2 symmetric grid on mobile, 4 columns on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 pb-1.5 sm:p-5 sm:pb-2">
                <CardTitle className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                  {stat.label}
                </CardTitle>
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${stat.accent}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </CardHeader>
              <CardContent className="p-3.5 pt-0 sm:p-5 sm:pt-0">
                <p
                  className={`font-mono text-2xl font-bold tracking-tight ${stat.valueClass}`}
                >
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Visiting Cards */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between p-4 pb-2 sm:p-6 sm:pb-4">
          <CardTitle className="text-sm font-semibold sm:text-base">
            Recent Visiting Cards
          </CardTitle>
          <Link
            href="/dashboard/cards"
            className="text-xs font-medium text-brand-accent hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent className="p-4 pt-1 sm:p-6 sm:pt-0">
          {cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 text-center">
              <CardsEmptyIllustration />
              <p className="mt-3 text-sm font-medium text-foreground">
                No visiting cards yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Start by filling out your profile details, then choose a
                template to design your first front and back visiting card.
              </p>
              <div className="mt-4 grid w-full max-w-xs grid-cols-2 gap-2.5 sm:flex sm:w-auto">
                <Link href="/dashboard/profile" className="w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="h-9 w-full">
                    1. Setup Profile
                  </Button>
                </Link>
                <Link href="/dashboard/cards/create" className="w-full sm:w-auto">
                  <Button size="sm" className="h-9 w-full">
                    2. Create Card
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {cards.slice(0, 5).map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col justify-between gap-3 py-3.5 first:pt-2 last:pb-1 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 sm:justify-start">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {card.cardName}
                      </p>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          STATUS_BADGE_STYLES[card.status] ??
                          STATUS_BADGE_STYLES.DRAFT
                        }`}
                      >
                        {card.status}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {card.template?.name ?? "Custom Template"}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
                    <Link href={`/dashboard/cards/${card.id}/edit`} className="w-full sm:w-auto">
                      <Button variant="outline" size="sm" className="h-9 w-full sm:h-8">
                        Edit Design
                      </Button>
                    </Link>
                    <Link href={`/dashboard/cards/${card.id}`} className="w-full sm:w-auto">
                      <Button variant="secondary" size="sm" className="h-9 w-full sm:h-8">
                        Preview &amp; QR
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
