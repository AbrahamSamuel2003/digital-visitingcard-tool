import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { getCachedActiveTemplates } from "@/lib/templates-cache";
import type { CardSideDesign } from "@/types/card-design";
import { CardEditor } from "@/components/designer/card-editor";

export default async function EditCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }
  const { id } = await params;

  const [card, templateOptions] = await Promise.all([
    db.visitingCard.findFirst({
      where: { id, userId: session.user.id },
      include: { design: true, qrProfile: true, profile: true },
    }),
    getCachedActiveTemplates(),
  ]);

  if (!card || !card.design) {
    notFound();
  }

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

