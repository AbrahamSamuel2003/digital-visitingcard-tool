import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { updateCardSchema } from "@/lib/validators/card";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const card = await db.visitingCard.findFirst({
    where: { id, userId: session.user.id },
    include: {
      design: true,
      qrProfile: true,
      profile: true,
      template: true,
    },
  });

  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json({ card });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await db.visitingCard.findFirst({
    where: { id, userId: session.user.id },
    include: { design: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = updateCardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid design payload" },
      { status: 400 }
    );
  }

  const updated = await db.$transaction(async (tx) => {
    if (parsed.data.cardName) {
      await tx.visitingCard.update({
        where: { id },
        data: { cardName: parsed.data.cardName },
      });
    }

    if (
      parsed.data.frontDesign ||
      parsed.data.backDesign ||
      parsed.data.cardWidth !== undefined ||
      parsed.data.cardHeight !== undefined ||
      parsed.data.bleedMm !== undefined
    ) {
      await tx.cardDesign.update({
        where: { cardId: id },
        data: {
          ...(parsed.data.frontDesign
            ? { frontDesign: parsed.data.frontDesign as object }
            : {}),
          ...(parsed.data.backDesign
            ? { backDesign: parsed.data.backDesign as object }
            : {}),
          ...(parsed.data.cardWidth !== undefined
            ? { cardWidth: parsed.data.cardWidth }
            : {}),
          ...(parsed.data.cardHeight !== undefined
            ? { cardHeight: parsed.data.cardHeight }
            : {}),
          ...(parsed.data.bleedMm !== undefined
            ? { bleedMm: parsed.data.bleedMm }
            : {}),
        },
      });
    }

    return tx.visitingCard.findUnique({
      where: { id },
      include: { design: true, qrProfile: true },
    });
  });

  return NextResponse.json({ card: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await db.visitingCard.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  await db.visitingCard.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}

