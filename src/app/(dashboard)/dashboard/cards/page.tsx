import Link from "next/link";
import { PlusSquare } from "lucide-react";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import {
  CardsListClient,
  type CardListItem,
} from "@/components/cards/cards-list-client";

export default async function MyCardsPage() {
  const session = await getServerSession();
  const rows = await db.visitingCard.findMany({
    where: { userId: session!.user.id },
    include: { template: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const cards: CardListItem[] = rows.map((r) => ({
    id: r.id,
    cardName: r.cardName,
    publicId: r.publicId,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    templateName: r.template?.name ?? "Custom",
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            My Visiting Cards
          </h1>
          <p className="text-sm text-muted-foreground">
            Edit designs, manage publication status, and download dynamic QR
            codes.
          </p>
        </div>
        <Link href="/dashboard/cards/create">
          <Button>
            <PlusSquare className="h-4 w-4" />
            Create New Card
          </Button>
        </Link>
      </div>

      <CardsListClient initialCards={cards} />
    </div>
  );
}

