import { readFile } from "fs/promises";
import path from "path";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { CardElement, CardSideDesign } from "@/types/card-design";
import { generateQrPngBuffer } from "@/lib/qr";
import type { CardProfilePreviewData } from "@/components/designer/card-canvas";

const MM_TO_PT = 72 / 25.4;

function mm(val: number): number {
  return val * MM_TO_PT;
}

function hexToRgb(hex: string) {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#0F172A";
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;
  return { r, g, b };
}

function resolvePdfText(
  el: CardElement,
  profile: CardProfilePreviewData
): string {
  if (el.text !== undefined && el.text !== "") return el.text;
  switch (el.type) {
    case "fullName":
      return profile.fullName || "Your Name";
    case "designation":
      return profile.designation || "Your Role / Title";
    case "companyName":
      return profile.companyName || "Your Company Name";
    case "phone":
      return profile.phone || "+91 00000 00000";
    case "email":
      return profile.email || "you@company.com";
    case "website":
      return profile.website || "yourwebsite.com";
    case "address":
      return (
        [profile.address, profile.city].filter(Boolean).join(", ") ||
        "Your Business Address"
      );
    case "bio":
      return (
        profile.bio ||
        "Scan the QR code to view my latest profile and save my contact."
      );
    case "cta":
      return "SCAN TO CONNECT";
    case "customText":
      return "Custom Text";
    default:
      return "";
  }
}

function drawBackground(
  page: PDFPage,
  design: CardSideDesign,
  totalWidthPt: number,
  totalHeightPt: number
) {
  if (design.backgroundType === "gradient" && design.gradient) {
    const from = hexToRgb(design.gradient.from);
    const to = hexToRgb(design.gradient.to);
    const steps = 64;
    const bandWidth = totalWidthPt / steps;

    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const r = from.r + (to.r - from.r) * t;
      const g = from.g + (to.g - from.g) * t;
      const b = from.b + (to.b - from.b) * t;

      page.drawRectangle({
        x: i * bandWidth,
        y: 0,
        width: bandWidth + 0.5,
        height: totalHeightPt,
        color: rgb(r, g, b),
      });
    }
    return;
  }

  const c = hexToRgb(design.backgroundColor);
  page.drawRectangle({
    x: 0,
    y: 0,
    width: totalWidthPt,
    height: totalHeightPt,
    color: rgb(c.r, c.g, c.b),
  });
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
    // Bottom-left
    [x0, 0, x0, markLen],
    [0, y0, markLen, y0],
    // Bottom-right
    [x1, 0, x1, markLen],
    [bleedPt * 2 + trimW - markLen, y0, bleedPt * 2 + trimW, y0],
    // Top-left
    [x0, bleedPt * 2 + trimH - markLen, x0, bleedPt * 2 + trimH],
    [0, y1, markLen, y1],
    // Top-right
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

async function tryEmbedLocalImage(pdfDoc: PDFDocument, urlPath?: string | null) {
  if (!urlPath) return null;

  try {
    if (urlPath.startsWith("data:image/")) {
      const match = /^data:image\/(png|jpe?g);base64,(.+)$/i.exec(urlPath);
      if (!match) return null;
      const bytes = Buffer.from(match[2], "base64");
      return match[1].toLowerCase() === "png"
        ? await pdfDoc.embedPng(bytes)
        : await pdfDoc.embedJpg(bytes);
    }

    if (urlPath.startsWith("https://")) {
      const res = await fetch(urlPath, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      const contentType = res.headers.get("content-type") ?? "";
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (contentType.includes("png") || urlPath.toLowerCase().endsWith(".png")) {
        return await pdfDoc.embedPng(bytes);
      }
      if (
        contentType.includes("jpeg") ||
        contentType.includes("jpg") ||
        urlPath.toLowerCase().endsWith(".jpg") ||
        urlPath.toLowerCase().endsWith(".jpeg")
      ) {
        return await pdfDoc.embedJpg(bytes);
      }
      return null;
    }

    if (urlPath.startsWith("/uploads/") || urlPath.startsWith("/templates/")) {
      const absPath = path.join(process.cwd(), "public", urlPath.slice(1));
      const bytes = await readFile(absPath);
      if (urlPath.toLowerCase().endsWith(".png")) {
        return await pdfDoc.embedPng(bytes);
      }
      if (
        urlPath.toLowerCase().endsWith(".jpg") ||
        urlPath.toLowerCase().endsWith(".jpeg")
      ) {
        return await pdfDoc.embedJpg(bytes);
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function generateVisitingCardPdf(options: {
  frontDesign: CardSideDesign;
  backDesign: CardSideDesign;
  profile: CardProfilePreviewData;
  profileUrl: string;
  widthMm: number;
  heightMm: number;
  bleedMm: number;
}): Promise<Uint8Array> {
  const {
    frontDesign,
    backDesign,
    profile,
    profileUrl,
    widthMm,
    heightMm,
    bleedMm,
  } = options;

  const pdfDoc = await PDFDocument.create();
  const fonts = {
    sans: await pdfDoc.embedFont(StandardFonts.Helvetica),
    sansBold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
    serif: await pdfDoc.embedFont(StandardFonts.TimesRoman),
    serifBold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
    mono: await pdfDoc.embedFont(StandardFonts.Courier),
    monoBold: await pdfDoc.embedFont(StandardFonts.CourierBold),
  };

  function pickFont(el: CardElement): PDFFont {
    const isBold =
      el.fontWeight === "bold" || el.fontWeight === "semibold";
    if (
      el.fontFamily === "Playfair Display" ||
      el.fontFamily === "Lora" ||
      el.fontFamily === "Cormorant Garamond" ||
      el.fontFamily === "Great Vibes"
    ) {
      return isBold ? fonts.serifBold : fonts.serif;
    }
    if (el.fontFamily === "JetBrains Mono") {
      return isBold ? fonts.monoBold : fonts.mono;
    }
    return isBold ? fonts.sansBold : fonts.sans;
  }

  const qrBuffer = await generateQrPngBuffer(profileUrl);
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  const avatarImage = await tryEmbedLocalImage(pdfDoc, profile.profileImage);
  const logoImage = await tryEmbedLocalImage(pdfDoc, profile.companyLogo);

  const trimW = mm(widthMm);
  const trimH = mm(heightMm);
  const bleedPt = mm(bleedMm);
  const pageW = trimW + bleedPt * 2;
  const pageH = trimH + bleedPt * 2;

  async function renderSide(design: CardSideDesign) {
    const page = pdfDoc.addPage([pageW, pageH]);
    drawBackground(page, design, pageW, pageH);

    for (const el of design.elements) {
      if (!el.visible) continue;

      const x = bleedPt + mm(el.xMm);
      const w = mm(el.widthMm);
      const h = mm(el.heightMm);
      // PDF origin is bottom-left; convert from top-left yMm
      const yBottom = bleedPt + trimH - mm(el.yMm) - h;
      const yTop = bleedPt + trimH - mm(el.yMm);

      if (el.type === "vectorShape" && el.svgPath) {
        const c = hexToRgb(el.backgroundColor ?? design.accentColor);
        page.drawSvgPath(el.svgPath, {
          x,
          y: yTop,
          scale: MM_TO_PT,
          color: rgb(c.r, c.g, c.b),
          opacity: el.opacity ?? 1,
        });
        continue;
      }

      if (el.type === "iconBadge") {
        const c = hexToRgb(el.backgroundColor ?? design.accentColor);
        const cx = x + w / 2;
        const cy = yBottom + h / 2;
        const radius = Math.min(w, h) / 2;

        if (el.badgeShape === "outline-circle") {
          page.drawCircle({
            x: cx,
            y: cy,
            size: radius,
            borderWidth: 1,
            borderColor: rgb(c.r, c.g, c.b),
          });
        } else if (el.badgeShape === "square") {
          page.drawRectangle({
            x,
            y: yBottom,
            width: w,
            height: h,
            color: rgb(c.r, c.g, c.b),
          });
        } else {
          page.drawCircle({
            x: cx,
            y: cy,
            size: radius,
            color: rgb(c.r, c.g, c.b),
          });
        }
        continue;
      }

      if (el.type === "accentBar" || el.type === "divider") {
        const c = hexToRgb(el.backgroundColor ?? design.accentColor);
        page.drawRectangle({
          x,
          y: yBottom,
          width: w,
          height: h,
          color: rgb(c.r, c.g, c.b),
        });
        continue;
      }

      if (el.type === "qrCode") {
        page.drawRectangle({
          x,
          y: yBottom,
          width: w,
          height: h,
          color: rgb(1, 1, 1),
        });
        const pad = mm(1);
        page.drawImage(qrImage, {
          x: x + pad,
          y: yBottom + pad,
          width: Math.max(1, w - pad * 2),
          height: Math.max(1, h - pad * 2),
        });
        continue;
      }

      if (el.type === "profilePhoto" && avatarImage) {
        page.drawImage(avatarImage, { x, y: yBottom, width: w, height: h });
        continue;
      }

      if (el.type === "companyLogo" && logoImage) {
        page.drawImage(logoImage, { x, y: yBottom, width: w, height: h });
        continue;
      }

      if (el.type === "imageAsset" && el.imageUrl) {
        const assetImg = await tryEmbedLocalImage(pdfDoc, el.imageUrl);
        if (assetImg) {
          page.drawImage(assetImg, {
            x,
            y: yBottom,
            width: w,
            height: h,
            opacity: el.opacity ?? 1,
          });
        }
        continue;
      }

      const text = resolvePdfText(el, profile);
      if (!text) continue;

      const font = pickFont(el);
      let fontSize = el.fontSizePt ?? 9;
      const c = hexToRgb(el.color ?? design.textColor);
      const lineText = text.replace(/\r?\n/g, " ");
      let textWidth = font.widthOfTextAtSize(lineText, fontSize);

      const isMultiLine = el.type === "bio" || el.type === "address";
      if (!isMultiLine && textWidth > w && w > 0) {
        fontSize = Math.max(4.5, fontSize * (w / textWidth) * 0.98);
        textWidth = font.widthOfTextAtSize(lineText, fontSize);
      }

      let textX = x;
      if (el.align === "center") {
        textX = x + (w - textWidth) / 2;
      } else if (el.align === "right") {
        textX = x + w - textWidth;
      }

      const textY = yBottom + h - fontSize;
      page.drawText(lineText, {
        x: textX,
        y: textY,
        size: fontSize,
        font,
        color: rgb(c.r, c.g, c.b),
        ...(isMultiLine ? { maxWidth: w } : {}),
      });
    }

    drawCropMarks(page, trimW, trimH, bleedPt);
  }

  await renderSide(frontDesign);
  await renderSide(backDesign);

  return pdfDoc.save();
}

