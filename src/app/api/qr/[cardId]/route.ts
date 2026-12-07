import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import {
  generateQrPngBuffer,
  generateQrSvg,
  getPublicCardUrl,
} from "@/lib/qr";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ cardId: string }> }
) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { cardId } = await params;
  const card = await db.visitingCard.findFirst({
    where: { id: cardId, userId: session.user.id },
    include: { qrProfile: true },
  });
  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  const url = card.qrProfile?.profileUrl ?? getPublicCardUrl(card.publicId);
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "svg";

  if (format === "png") {
    const pngBuffer = await generateQrPngBuffer(url);
    return new NextResponse(new Uint8Array(pngBuffer), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="qr-${card.publicId}.png"`,
      },
    });
  }

  const svg = card.qrProfile?.qrSvg ?? (await generateQrSvg(url));
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": `attachment; filename="qr-${card.publicId}.svg"`,
    },
  });
}

