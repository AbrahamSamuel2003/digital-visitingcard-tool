import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { createCardSchema } from "@/lib/validators/card";
import { generateQrSvg, getPublicCardUrl } from "@/lib/qr";

export async function GET() {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cards = await db.visitingCard.findMany({
    where: { userId: session.user.id },
    include: {
      template: { select: { id: true, name: true, category: true } },
      qrProfile: { select: { profileUrl: true, isActive: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ cards });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createCardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid card data" },
      { status: 400 }
    );
  }

  const template = await db.cardTemplate.findFirst({
    where: { id: parsed.data.templateId, isActive: true },
  });
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  // Ensure the user has a profile to link this card to
  let profile = parsed.data.profileId
    ? await db.userProfile.findFirst({
        where: { id: parsed.data.profileId, userId: session.user.id },
      })
    : await db.userProfile.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: "asc" },
      });

  if (!profile) {
    profile = await db.userProfile.create({
      data: {
        userId: session.user.id,
        fullName: session.user.name || "Your Name",
        email: session.user.email,
      },
    });
  }

  const publicId = nanoid(10);
  const profileUrl = getPublicCardUrl(publicId);
  const qrSvg = await generateQrSvg(profileUrl);

  const card = await db.visitingCard.create({
    data: {
      userId: session.user.id,
      profileId: profile.id,
      templateId: template.id,
      cardName: parsed.data.cardName,
      publicId,
      status: "DRAFT",
      design: {
        create: {
          frontDesign: template.frontConfig as object,
          backDesign: template.backConfig as object,
          cardWidth: 89.0,
          cardHeight: 51.0,
          bleedMm: 3.0,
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
      design: true,
      qrProfile: true,
      template: true,
    },
  });

  return NextResponse.json({ card }, { status: 201 });
}

