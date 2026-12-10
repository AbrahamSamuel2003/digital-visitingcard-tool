import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { generateQrSvg, getPublicCardUrl } from "@/lib/qr";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const source = await db.visitingCard.findFirst({
    where: { id, userId: session.user.id },
    include: {
      design: true,
      template: { select: { name: true } },
    },
  });

  if (!source || !source.design) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const publicId = nanoid(10);
  const profileUrl = getPublicCardUrl(publicId);
  const qrSvg = await generateQrSvg(profileUrl);

  const created = await db.visitingCard.create({
    data: {
      userId: session.user.id,
      profileId: source.profileId,
      templateId: source.templateId,
      cardName: `${source.cardName} (Copy)`,
      publicId,
      status: "DRAFT",
      design: {
        create: {
          frontDesign: source.design.frontDesign as object,
          backDesign: source.design.backDesign as object,
          cardWidth: source.design.cardWidth,
          cardHeight: source.design.cardHeight,
          bleedMm: source.design.bleedMm,
        },
      },
      qrProfile: {
        create: {
          profileUrl,
          qrSvg,
          isActive: true,
        },
      },
    },
    include: {
      template: { select: { name: true } },
    },
  });

  return NextResponse.json(
    {
      card: {
        id: created.id,
        cardName: created.cardName,
        publicId: created.publicId,
        status: created.status,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
        templateName: created.template?.name ?? "Custom",
      },
    },
    { status: 201 }
  );
}

