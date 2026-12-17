"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Edit,
  Eye,
  QrCode,
  Globe,
  Archive,
  Trash2,
  PlusSquare,
  Copy,
  FileDown,
} from "lucide-react";
import { toast } from "sonner";
import type { CardSideDesign } from "@/types/card-design";
import { useCardPdfExport } from "@/components/designer/export-card-pdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CardsEmptyIllustration } from "@/components/cards/cards-empty-illustration";

export interface CardListItem {
  id: string;
  cardName: string;
  publicId: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
  templateName: string;
}

export function CardsListClient({
  initialCards,
}: {
  initialCards: CardListItem[];
}) {
  const router = useRouter();
  const [cards, setCards] = useState(initialCards);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const { exporting, exportCardPdf, exportStage } = useCardPdfExport();

  async function downloadCardPdf(card: CardListItem) {
    setDownloadingId(card.id);
    try {
      const res = await fetch(`/api/cards/${card.id}`);
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.card?.design) {
        throw new Error(data?.error ?? "Could not load card design for PDF");
      }
      const c = data.card;
      await exportCardPdf({
        cardId: c.id,
        cardName: c.cardName,
        frontDesign: c.design.frontDesign as CardSideDesign,
        backDesign: c.design.backDesign as CardSideDesign,
        profile: c.profile ?? {},
        qrSvg: c.qrProfile?.qrSvg,
        widthMm: Number(c.design.cardWidth),
        heightMm: Number(c.design.cardHeight),
        bleedMm: Number(c.design.bleedMm),
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "PDF export failed");
    } finally {
      setDownloadingId(null);
    }
  }

  async function updateStatus(
    id: string,
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED"
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/cards/${id}/publish`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setCards((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
      toast.success(`Card status updated to ${status}`);
      router.refresh();
    } catch {
      toast.error("Could not update card status");
    } finally {
      setBusyId(null);
    }
  }

  async function duplicateCard(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/cards/${id}/duplicate`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to duplicate");
      const data = await res.json();
      if (data.card) {
        setCards((prev) => [data.card, ...prev]);
      }
      toast.success("Card duplicated");
      router.refresh();
    } catch {
      toast.error("Could not duplicate card");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteCard(id: string) {
    setBusyId(id);
    setConfirmDeleteId(null);
    try {
      const res = await fetch(`/api/cards/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setCards((prev) => prev.filter((c) => c.id !== id));
      toast.success("Card deleted");
      router.refresh();
    } catch {
      toast.error("Could not delete card");
    } finally {
      setBusyId(null);
    }
  }

  if (cards.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <CardsEmptyIllustration />
          <p className="mt-4 text-base font-semibold text-foreground">
            You haven&apos;t created any visiting cards yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Choose a template to start customizing your physical card and
            dynamic QR profile.
          </p>
          <Link href="/dashboard/cards/create" className="mt-5">
            <Button>
              <PlusSquare className="h-4 w-4" />
              Create Visiting Card
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-4">
        {cards.map((card) => (
          <Card key={card.id}>
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="break-words text-base font-semibold text-foreground">
                    {card.cardName}
                  </h3>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    card.status === "PUBLISHED"
                      ? "bg-accent/15 text-accent"
                      : card.status === "ARCHIVED"
                      ? "bg-secondary text-muted-foreground"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {card.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Template: <span className="font-medium">{card.templateName}</span>{" "}
                · QR ID:{" "}
                <span className="font-mono text-foreground">
                  {card.publicId}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <Link href={`/dashboard/cards/${card.id}/edit`}>
                <Button variant="default" size="sm">
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
              <Link href={`/dashboard/cards/${card.id}`}>
                <Button variant="outline" size="sm">
                  <Eye className="h-3.5 w-3.5" />
                  Preview &amp; QR
                </Button>
              </Link>
              <a href={`/api/qr/${card.id}?format=svg`} download>
                <Button variant="outline" size="sm">
                  <QrCode className="h-3.5 w-3.5" />
                  QR SVG
                </Button>
              </a>
              <Button
                variant="outline"
                size="sm"
                disabled={exporting || downloadingId === card.id}
                onClick={() => void downloadCardPdf(card)}
              >
                <FileDown className="h-3.5 w-3.5" />
                {downloadingId === card.id ? (
                  "Exporting..."
                ) : (
                  <>
                    <span className="sm:hidden">PDF</span>
                    <span className="hidden sm:inline">Download PDF</span>
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={busyId === card.id}
                onClick={() =>
                  updateStatus(
                    card.id,
                    card.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
                  )
                }
              >
                <Globe className="h-3.5 w-3.5" />
                {card.status === "PUBLISHED" ? "Unpublish" : "Publish"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={busyId === card.id}
                onClick={() => duplicateCard(card.id)}
                title="Duplicate card"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Duplicate</span>
              </Button>
              {card.status !== "ARCHIVED" && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busyId === card.id}
                  onClick={() => updateStatus(card.id, "ARCHIVED")}
                  title="Archive card"
                >
                  <Archive className="h-3.5 w-3.5" />
                </Button>
              )}
              {confirmDeleteId === card.id ? (
                <div className="flex items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/5 px-1.5 py-0.5">
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-7 px-2 text-[11px]"
                    disabled={busyId === card.id}
                    onClick={() => deleteCard(card.id)}
                  >
                    Confirm Delete
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-[11px]"
                    disabled={busyId === card.id}
                    onClick={() => setConfirmDeleteId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busyId === card.id}
                  onClick={() => setConfirmDeleteId(card.id)}
                  title="Delete card"
                >
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
      </div>
      {exportStage}
    </>
  );
}

