import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { getPublicCardUrl } from "@/lib/qr";
import { generateVisitingCardPdf } from "@/lib/pdf";
import type { CardSideDesign } from "@/types/card-design";

async function handleExport(cardId: string) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const card = await db.visitingCard.findFirst({
    where: { id: cardId, userId: session.user.id },
    include: { design: true, qrProfile: true, profile: true },
  });

  if (!card || !card.design) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const profileUrl =
    card.qrProfile?.profileUrl ?? getPublicCardUrl(card.publicId);

  const pdfBytes = await generateVisitingCardPdf({
    frontDesign: card.design.frontDesign as unknown as CardSideDesign,
    backDesign: card.design.backDesign as unknown as CardSideDesign,
    profile: card.profile,
    profileUrl,
    widthMm: Number(card.design.cardWidth),
    heightMm: Number(card.design.cardHeight),
    bleedMm: Number(card.design.bleedMm),
  });

  const safeName = card.cardName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return new NextResponse(new Uint8Array(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName || "visiting-card"}.pdf"`,
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const { cardId } = await params;
  return handleExport(cardId);
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const { cardId } = await params;
  return handleExport(cardId);
}

