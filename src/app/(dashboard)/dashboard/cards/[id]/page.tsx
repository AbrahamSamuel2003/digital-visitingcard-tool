import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit, ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { getPublicCardUrl } from "@/lib/qr";
import type { CardSideDesign } from "@/types/card-design";
import { ResponsiveCardPreview } from "@/components/designer/responsive-card-preview";
import { CardPreviewActions } from "@/components/cards/card-preview-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CardPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession();
  const { id } = await params;

  const card = await db.visitingCard.findFirst({
    where: { id, userId: session!.user.id },
    include: { design: true, qrProfile: true, profile: true },
  });

  if (!card || !card.design) {
    notFound();
  }

  const publicUrl =
    card.qrProfile?.profileUrl ?? getPublicCardUrl(card.publicId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/cards">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {card.cardName}
            </h1>
            <p className="font-mono text-xs text-muted-foreground">
              Status: {card.status} · Permanent QR ID: {card.publicId}
            </p>
          </div>
        </div>

        <Link href={`/dashboard/cards/${card.id}/edit`}>
          <Button size="sm">
            <Edit className="h-3.5 w-3.5" />
            Edit Card Design
          </Button>
        </Link>
      </div>

      <CardPreviewActions
        cardId={card.id}
        publicUrl={publicUrl}
        initialStatus={card.status}
        exportPayload={{
          cardId: card.id,
          cardName: card.cardName,
          frontDesign: card.design.frontDesign as unknown as CardSideDesign,
          backDesign: card.design.backDesign as unknown as CardSideDesign,
          profile: card.profile,
          qrSvg: card.qrProfile?.qrSvg,
          widthMm: Number(card.design.cardWidth),
          heightMm: Number(card.design.cardHeight),
          bleedMm: Number(card.design.bleedMm),
        }}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Front &amp; Back Card Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-center gap-6">
            <div className="w-full max-w-[340px] space-y-2">
              <p className="font-mono text-xs text-muted-foreground">FRONT</p>
              <ResponsiveCardPreview
                design={card.design.frontDesign as unknown as CardSideDesign}
                profile={card.profile}
                qrSvg={card.qrProfile?.qrSvg}
                widthMm={Number(card.design.cardWidth)}
                heightMm={Number(card.design.cardHeight)}
                maxWidthPx={340}
              />
            </div>
            <div className="w-full max-w-[340px] space-y-2">
              <p className="font-mono text-xs text-muted-foreground">BACK</p>
              <ResponsiveCardPreview
                design={card.design.backDesign as unknown as CardSideDesign}
                profile={card.profile}
                qrSvg={card.qrProfile?.qrSvg}
                widthMm={Number(card.design.cardWidth)}
                heightMm={Number(card.design.cardHeight)}
                maxWidthPx={340}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dynamic QR Code</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4 text-center">
            <div className="h-44 w-44 rounded-xl border border-border bg-white p-3">
              {card.qrProfile?.qrSvg && (
                <div
                  className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: card.qrProfile.qrSvg }}
                />
              )}
            </div>
            <p className="break-all font-mono text-xs text-muted-foreground">
              {publicUrl}
            </p>
            <p className="text-xs text-muted-foreground">
              This QR code is permanent. Updating your profile details never
              changes this QR code.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

