import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import type { CardSideDesign } from "@/types/card-design";
import { CardEditor } from "@/components/designer/card-editor";
import type { TemplateOption } from "@/components/cards/template-picker";

export default async function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession();
  const { id } = await params;

  const [card, templates] = await Promise.all([
    db.visitingCard.findFirst({
      where: { id, userId: session!.user.id },
      include: { design: true, qrProfile: true, profile: true },
    }),
    db.cardTemplate.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  if (!card || !card.design) {
    notFound();
  }

  const templateOptions: TemplateOption[] = templates.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    frontConfig: t.frontConfig as unknown as CardSideDesign,
    backConfig: t.backConfig as unknown as CardSideDesign,
  }));

  return (
    <CardEditor
      cardId={card.id}
      initialCardName={card.cardName}
      initialStatus={card.status}
      initialFront={card.design.frontDesign as unknown as CardSideDesign}
      initialBack={card.design.backDesign as unknown as CardSideDesign}
      initialWidthMm={Number(card.design.cardWidth)}
      initialHeightMm={Number(card.design.cardHeight)}
      initialBleedMm={Number(card.design.bleedMm)}
      qrSvg={card.qrProfile?.qrSvg ?? null}
      profile={card.profile}
      templates={templateOptions}
    />
  );
}

