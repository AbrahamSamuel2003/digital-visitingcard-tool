import Link from "next/link";
import { PlusSquare, UserCircle, ExternalLink, CreditCard } from "lucide-react";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await getServerSession();
  const userId = session!.user.id;

  const [cards, profileCount] = await Promise.all([
    db.visitingCard.findMany({
      where: { userId },
      include: { template: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.userProfile.count({ where: { userId } }),
  ]);

  const totalCards = cards.length;
  const draftCards = cards.filter((c) => c.status === "DRAFT").length;
  const publishedCards = cards.filter((c) => c.status === "PUBLISHED").length;
  const firstPublished = cards.find((c) => c.status === "PUBLISHED");

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your visiting cards, digital profiles, and dynamic QR codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/dashboard/profile">
            <Button variant="outline" size="sm">
              <UserCircle className="h-4 w-4" />
              Edit Profile
            </Button>
          </Link>
          {firstPublished && (
            <Link href={`/card/${firstPublished.publicId}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" />
                View Digital Profile
              </Button>
            </Link>
          )}
          <Link href="/dashboard/cards/create">
            <Button size="sm">
              <PlusSquare className="h-4 w-4" />
              Create New Visiting Card
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Cards Created
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-2xl font-bold text-foreground">
              {totalCards}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Active Digital Profiles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-2xl font-bold text-foreground">
              {profileCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Draft Cards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-2xl font-bold text-foreground">
              {draftCards}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Published Cards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-2xl font-bold text-accent">
              {publishedCards}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Visiting Cards */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Recent Visiting Cards</CardTitle>
          </div>
          <Link
            href="/dashboard/cards"
            className="text-xs font-medium text-brand-accent hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 text-center">
              <CreditCard className="h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium text-foreground">
                No visiting cards yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Start by filling out your profile details, then choose a
                template to design your first front and back visiting card.
              </p>
              <div className="mt-4 flex gap-2">
                <Link href="/dashboard/profile">
                  <Button variant="outline" size="sm">
                    1. Setup Profile
                  </Button>
                </Link>
                <Link href="/dashboard/cards/create">
                  <Button size="sm">2. Create Card</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {cards.slice(0, 5).map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {card.cardName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {card.template?.name ?? "Custom"} ·{" "}
                      <span className="font-mono">{card.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/cards/${card.id}/edit`}>
                      <Button variant="outline" size="sm">
                        Edit Design
                      </Button>
                    </Link>
                    <Link href={`/dashboard/cards/${card.id}`}>
                      <Button variant="secondary" size="sm">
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
