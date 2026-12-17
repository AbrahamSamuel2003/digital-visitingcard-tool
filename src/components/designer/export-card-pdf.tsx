"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import { toast } from "sonner";
import type { CardSideDesign } from "@/types/card-design";
import {
  CardCanvas,
  type CardProfilePreviewData,
} from "@/components/designer/card-canvas";

const MM_TO_PT = 72 / 25.4;

function mm(val: number): number {
  return val * MM_TO_PT;
}

function hexToRgb(hex: string) {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#FFFFFF";
  return {
    r: parseInt(clean.slice(1, 3), 16) / 255,
    g: parseInt(clean.slice(3, 5), 16) / 255,
    b: parseInt(clean.slice(5, 7), 16) / 255,
  };
}

function drawCropMarks(
  page: PDFPage,
  trimW: number,
  trimH: number,
  bleedPt: number
) {
  if (bleedPt <= 0) return;
  const markLen = Math.min(bleedPt * 0.75, mm(2.5));
  const markColor = rgb(0.5, 0.5, 0.5);
  const x0 = bleedPt;
  const y0 = bleedPt;
  const x1 = bleedPt + trimW;
  const y1 = bleedPt + trimH;

  const lines: Array<[number, number, number, number]> = [
    [x0, 0, x0, markLen],
    [0, y0, markLen, y0],
    [x1, 0, x1, markLen],
    [bleedPt * 2 + trimW - markLen, y0, bleedPt * 2 + trimW, y0],
    [x0, bleedPt * 2 + trimH - markLen, x0, bleedPt * 2 + trimH],
    [0, y1, markLen, y1],
    [x1, bleedPt * 2 + trimH - markLen, x1, bleedPt * 2 + trimH],
    [bleedPt * 2 + trimW - markLen, y1, bleedPt * 2 + trimW, y1],
  ];

  for (const [sx, sy, ex, ey] of lines) {
    page.drawLine({
      start: { x: sx, y: sy },
      end: { x: ex, y: ey },
      thickness: 0.4,
      color: markColor,
    });
  }
}

export interface CardPdfExportPayload {
  cardId: string;
  cardName: string;
  frontDesign: CardSideDesign;
  backDesign: CardSideDesign;
  profile: CardProfilePreviewData;
  qrSvg?: string | null;
  widthMm: number;
  heightMm: number;
  bleedMm: number;
}

async function waitForNodeAssets(node: HTMLElement) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const imgs = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      }
      if (typeof img.decode === "function") {
        await img.decode().catch(() => undefined);
      }
    })
  );
  // Allow two animation frames for AutoFitText useLayoutEffect to settle
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );
}

export function useCardPdfExport() {
  const [activeJob, setActiveJob] = useState<CardPdfExportPayload | null>(null);
  const [exporting, setExporting] = useState(false);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const resolveJobRef = useRef<(() => void) | null>(null);

  const exportCardPdf = useCallback(
    async (
      payload: CardPdfExportPayload,
      beforeExport?: () => Promise<void>
    ) => {
      if (exporting) return;
      setExporting(true);
      try {
        if (beforeExport) {
          await beforeExport();
        }
        await new Promise<void>((resolve) => {
          resolveJobRef.current = resolve;
          setActiveJob(payload);
        });
      } finally {
        setActiveJob(null);
        setExporting(false);
      }
    },
    [exporting]
  );

  useEffect(() => {
    if (!activeJob) return;
    let cancelled = false;

    async function runCapture(job: CardPdfExportPayload) {
      try {
        const frontNode = frontRef.current?.firstElementChild as HTMLElement | null;
        const backNode = backRef.current?.firstElementChild as HTMLElement | null;
        if (!frontNode || !backNode) {
          throw new Error("Export stage not ready");
        }

        await Promise.all([
          waitForNodeAssets(frontNode),
          waitForNodeAssets(backNode),
        ]);
        if (cancelled) return;

        const captureOpts = {
          pixelRatio: 2,
          cacheBust: true,
          skipAutoScale: true,
        };

        const [frontDataUrl, backDataUrl] = await Promise.all([
          toPng(frontNode, captureOpts),
          toPng(backNode, captureOpts),
        ]);
        if (cancelled) return;

        const pdfDoc = await PDFDocument.create();
        const trimW = mm(job.widthMm);
        const trimH = mm(job.heightMm);
        const bleedPt = mm(job.bleedMm);
        const pageW = trimW + bleedPt * 2;
        const pageH = trimH + bleedPt * 2;

        const sides: Array<{ design: CardSideDesign; dataUrl: string }> = [
          { design: job.frontDesign, dataUrl: frontDataUrl },
          { design: job.backDesign, dataUrl: backDataUrl },
        ];

        for (const side of sides) {
          const page = pdfDoc.addPage([pageW, pageH]);
          const bg = hexToRgb(side.design.backgroundColor);
          page.drawRectangle({
            x: 0,
            y: 0,
            width: pageW,
            height: pageH,
            color: rgb(bg.r, bg.g, bg.b),
          });

          const pngImage = await pdfDoc.embedPng(side.dataUrl);
          page.drawImage(pngImage, {
            x: bleedPt,
            y: bleedPt,
            width: trimW,
            height: trimH,
          });

          drawCropMarks(page, trimW, trimH, bleedPt);
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([new Uint8Array(pdfBytes)], {
          type: "application/pdf",
        });
        const url = URL.createObjectURL(blob);
        const safeName = job.cardName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");

        const a = document.createElement("a");
        a.href = url;
        a.download = `${safeName || "visiting-card"}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast.success("Print-ready PDF exported");
      } catch {
        // Fallback to server PDF export if browser capture is blocked
        const a = document.createElement("a");
        a.href = `/api/export/${job.cardId}`;
        a.download = "";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } finally {
        resolveJobRef.current?.();
        resolveJobRef.current = null;
      }
    }

    void runCapture(activeJob);
    return () => {
      cancelled = true;
    };
  }, [activeJob]);

  const exportStage = activeJob ? (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 -left-[99999px] z-[-1] opacity-0"
    >
      <div ref={frontRef}>
        <CardCanvas
          design={activeJob.frontDesign}
          profile={activeJob.profile}
          qrSvg={activeJob.qrSvg}
          widthMm={activeJob.widthMm}
          heightMm={activeJob.heightMm}
          displayWidthPx={1051}
          interactive={false}
          showSafeMargins={false}
          snapToGrid={false}
        />
      </div>
      <div ref={backRef}>
        <CardCanvas
          design={activeJob.backDesign}
          profile={activeJob.profile}
          qrSvg={activeJob.qrSvg}
          widthMm={activeJob.widthMm}
          heightMm={activeJob.heightMm}
          displayWidthPx={1051}
          interactive={false}
          showSafeMargins={false}
          snapToGrid={false}
        />
      </div>
    </div>
  ) : null;

  return { exporting, exportCardPdf, exportStage };
}

