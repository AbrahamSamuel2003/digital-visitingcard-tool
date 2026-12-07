"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, Globe, ExternalLink, Download, FileDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CardPreviewActions({
  cardId,
  publicUrl,
  initialStatus,
}: {
  cardId: string;
  publicUrl: string;
  initialStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast.success("Public profile URL copied");
    setTimeout(() => setCopied(false), 1800);
  }

  async function togglePublish() {
    const nextStatus = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/cards/${cardId}/publish`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setStatus(nextStatus);
      toast.success(
        nextStatus === "PUBLISHED" ? "Card is now live!" : "Card unpublished"
      );
      router.refresh();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant={status === "PUBLISHED" ? "secondary" : "default"}
        size="sm"
        onClick={togglePublish}
      >
        <Globe className="h-3.5 w-3.5" />
        {status === "PUBLISHED" ? "Unpublish" : "Publish Card"}
      </Button>

      <Button variant="outline" size="sm" onClick={copyUrl}>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-accent" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
        Copy Profile URL
      </Button>

      <a href={`/api/export/${cardId}`} download>
        <Button variant="default" size="sm">
          <FileDown className="h-3.5 w-3.5" />
          Download Print PDF
        </Button>
      </a>

      <a href={`/api/qr/${cardId}?format=svg`} download>
        <Button variant="outline" size="sm">
          <Download className="h-3.5 w-3.5" />
          QR SVG
        </Button>
      </a>

      <a href={`/api/qr/${cardId}?format=png`} download>
        <Button variant="outline" size="sm">
          <Download className="h-3.5 w-3.5" />
          QR PNG
        </Button>
      </a>

      {status === "PUBLISHED" && (
        <a href={publicUrl} target="_blank" rel="noreferrer">
          <Button variant="outline" size="sm">
            <ExternalLink className="h-3.5 w-3.5" />
            Open Digital Profile
          </Button>
        </a>
      )}
    </div>
  );
}

