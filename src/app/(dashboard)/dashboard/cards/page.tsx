import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          My Visiting Cards
        </h1>
        <p className="text-sm text-muted-foreground">
          Edit designs, manage publication status, and download dynamic QR
          codes.
        </p>
      </div>

      <CardsListClient initialCards={cards} />
    </div>
  );
}

