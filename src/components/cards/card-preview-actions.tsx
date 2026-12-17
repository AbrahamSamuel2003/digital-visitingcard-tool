"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, Globe, ExternalLink, Download, FileDown } from "lucide-react";
import { toast } from "sonner";
import {
  useCardPdfExport,
  type CardPdfExportPayload,
} from "@/components/designer/export-card-pdf";
import { Button } from "@/components/ui/button";

export function CardPreviewActions({
  cardId,
  publicUrl,
  initialStatus,
  exportPayload,
}: {
  cardId: string;
  publicUrl: string;
  initialStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  exportPayload?: CardPdfExportPayload;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const { exporting, exportCardPdf, exportStage } = useCardPdfExport();

  async function copyUrl() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(publicUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = publicUrl;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast.success("Public profile URL copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy URL automatically");
    }
  }

  async function togglePublish() {
    const nextStatus = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setPublishing(true);
    try {
      const res = await fetch(`/api/cards/${cardId}/publish`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to update card status");
      }
      setStatus(nextStatus);
      toast.success(
        nextStatus === "PUBLISHED" ? "Card is now live!" : "Card unpublished"
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update card status"
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        {exportPayload ? (
          <Button
            variant="default"
            size="sm"
            disabled={exporting}
            onClick={() => void exportCardPdf(exportPayload)}
            className="w-full sm:w-auto"
          >
            <FileDown className="h-3.5 w-3.5 shrink-0" />
            <span>{exporting ? "Exporting..." : "Download Print PDF"}</span>
          </Button>
        ) : (
          <a href={`/api/export/${cardId}`} download className="w-full sm:w-auto">
            <Button variant="default" size="sm" className="w-full sm:w-auto">
              <FileDown className="h-3.5 w-3.5 shrink-0" />
              <span>Download Print PDF</span>
            </Button>
          </a>
        )}

      <Button
        variant={status === "PUBLISHED" ? "secondary" : "default"}
        size="sm"
        disabled={publishing}
        onClick={togglePublish}
        className="w-full sm:w-auto"
      >
        <Globe className="h-3.5 w-3.5 shrink-0" />
        <span>
          {publishing
            ? "Updating..."
            : status === "PUBLISHED"
            ? "Unpublish"
            : "Publish Card"}
        </span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={copyUrl}
        className="w-full sm:w-auto"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
        ) : (
          <Copy className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>Copy Profile URL</span>
      </Button>

      {status === "PUBLISHED" && (
        <a
          href={publicUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full sm:w-auto"
        >
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            <span>Open Profile</span>
          </Button>
        </a>
      )}

      <a
        href={`/api/qr/${cardId}?format=svg`}
        download
        className="w-full sm:w-auto"
      >
        <Button variant="outline" size="sm" className="w-full sm:w-auto">
          <Download className="h-3.5 w-3.5 shrink-0" />
          <span>QR SVG</span>
        </Button>
      </a>

        <a
          href={`/api/qr/${cardId}?format=png`}
          download
          className="w-full sm:w-auto"
        >
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>QR PNG</span>
          </Button>
        </a>
      </div>
      {exportStage}
    </>
  );
}
