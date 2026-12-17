"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { QrCode, User, Phone, Mail, Globe, MapPin } from "lucide-react";
import type {
  CardElement,
  CardIconName,
  CardSideDesign,
} from "@/types/card-design";

export interface CardProfilePreviewData {
  fullName?: string | null;
  designation?: string | null;
  companyName?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  bio?: string | null;
  profileImage?: string | null;
  companyLogo?: string | null;
}

interface CardCanvasProps {
  design: CardSideDesign;
  profile: CardProfilePreviewData;
  qrSvg?: string | null;
  widthMm?: number;
  heightMm?: number;
  displayWidthPx?: number;
  interactive?: boolean;
  selectedElementId?: string | null;
  showSafeMargins?: boolean;
  snapToGrid?: boolean;
  isPinching?: boolean;
  onSelectElement?: (id: string | null) => void;
  onMoveElement?: (id: string, xMm: number, yMm: number) => void;
  onResizeElement?: (id: string, patch: Partial<CardElement>) => void;
  onDragStart?: () => void;
  onDragEnd?: (moved: boolean) => void;
}

function getBackgroundStyle(design: CardSideDesign): string {
  if (design.backgroundType === "gradient" && design.gradient) {
    return `linear-gradient(${design.gradient.angleDeg}deg, ${design.gradient.from}, ${design.gradient.to})`;
  }
  return design.backgroundColor;
}

function resolveElementText(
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

function renderBadgeIcon(iconName?: CardIconName, sizePx = 10, color = "#fff") {
  const props = { style: { width: sizePx, height: sizePx, color } };
  switch (iconName) {
    case "person":
      return <User {...props} />;
    case "phone":
      return <Phone {...props} />;
    case "email":
      return <Mail {...props} />;
    case "website":
      return <Globe {...props} />;
    case "location":
    default:
      return <MapPin {...props} />;
  }
}

const MULTILINE_ELEMENT_TYPES = new Set(["bio", "address"]);

function AutoFitText({
  text,
  elementType,
  fontFamily,
  fontSizePx,
  fontWeight,
  color,
  align,
  letterSpacingEm,
}: {
  text: string;
  elementType: CardElement["type"];
  fontFamily: string;
  fontSizePx: number;
  fontWeight: number;
  color: string;
  align: "left" | "center" | "right";
  letterSpacingEm?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isMultiLine =
    MULTILINE_ELEMENT_TYPES.has(elementType) || text.includes("\n");
  const [fittedSizePx, setFittedSizePx] = useState(fontSizePx);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    let size = fontSizePx;
    node.style.fontSize = `${size}px`;

    const minSize = Math.max(4, fontSizePx * 0.45);
    if (!isMultiLine) {
      if (node.scrollWidth > node.clientWidth + 0.5 && node.clientWidth > 0) {
        const ratio = node.clientWidth / node.scrollWidth;
        size = Math.max(minSize, size * ratio * 0.98);
        node.style.fontSize = `${size}px`;
      }
    } else {
      let iter = 0;
      while (
        node.scrollHeight > node.clientHeight + 0.5 &&
        size > minSize &&
        iter++ < 40
      ) {
        size = Math.max(minSize, size - 0.5);
        node.style.fontSize = `${size}px`;
      }
    }
    setFittedSizePx(size);
  }, [text, fontSizePx, fontFamily, fontWeight, letterSpacingEm, isMultiLine]);

  return (
    <div
      ref={ref}
      className={`h-full w-full leading-tight ${
        isMultiLine
          ? "overflow-hidden whitespace-pre-wrap break-words"
          : "overflow-visible whitespace-nowrap"
      }`}
      style={{
        fontFamily,
        fontSize: `${fittedSizePx}px`,
        fontWeight,
        color,
        textAlign: align,
        letterSpacing: letterSpacingEm ? `${letterSpacingEm}em` : undefined,
      }}
    >
      {text}
    </div>
  );
}

export function CardCanvas({
  design,
  profile,
  qrSvg,
  widthMm = 89,
  heightMm = 51,
  displayWidthPx = 534,
  interactive = false,
  selectedElementId = null,
  showSafeMargins = false,
  snapToGrid = true,
  isPinching = false,
  onSelectElement,
  onMoveElement,
  onResizeElement,
  onDragStart,
  onDragEnd,
}: CardCanvasProps) {
  const pxPerMm = displayWidthPx / widthMm;
  const displayHeightPx = heightMm * pxPerMm;
  const containerRef = useRef<HTMLDivElement>(null);

  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    origXMm: number;
    origYMm: number;
    moved: boolean;
  } | null>(null);

  type ResizeCorner = "nw" | "ne" | "sw" | "se";
  const [resizeState, setResizeState] = useState<{
    id: string;
    corner: ResizeCorner;
    startX: number;
    startY: number;
    origXMm: number;
    origYMm: number;
    origWidthMm: number;
    origHeightMm: number;
    origFontSizePt?: number;
    isText: boolean;
    resized: boolean;
  } | null>(null);

  const [activeGuides, setActiveGuides] = useState<{
    vGuides: number[];
    hGuides: number[];
    rect: { xMm: number; yMm: number; widthMm: number; heightMm: number };
  } | null>(null);

  function handlePointerDown(e: React.PointerEvent, el: CardElement) {
    if (!interactive || isPinching) return;
    if (el.type === "vectorShape" && el.widthMm >= widthMm - 5) {
      // Allow clicking background-sized vector shapes to deselect or select canvas
      return;
    }
    e.stopPropagation();
    onSelectElement?.(el.id);

    if (!onMoveElement) return;
    onDragStart?.();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragState({
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origXMm: el.xMm,
      origYMm: el.yMm,
      moved: false,
    });
    setActiveGuides({
      vGuides: [],
      hGuides: [],
      rect: {
        xMm: el.xMm,
        yMm: el.yMm,
        widthMm: el.widthMm,
        heightMm: el.heightMm,
      },
    });
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragState || !onMoveElement) return;
    if (isPinching) {
      setDragState(null);
      setActiveGuides(null);
      return;
    }
    const draggedEl = design.elements.find((el) => el.id === dragState.id);
    if (!draggedEl) return;

    const dxMm = (e.clientX - dragState.startX) / pxPerMm;
    const dyMm = (e.clientY - dragState.startY) / pxPerMm;

    let nextX = dragState.origXMm + dxMm;
    let nextY = dragState.origYMm + dyMm;

    if (snapToGrid) {
      nextX = Math.round(nextX * 2) / 2;
      nextY = Math.round(nextY * 2) / 2;
    } else {
      nextX = Math.round(nextX * 10) / 10;
      nextY = Math.round(nextY * 10) / 10;
    }

    const vTargets = [widthMm / 2];
    const hTargets = [heightMm / 2];
    for (const other of design.elements) {
      if (other.id === dragState.id || !other.visible) continue;
      if (other.widthMm >= widthMm - 5 && other.heightMm >= heightMm - 5) {
        continue;
      }
      vTargets.push(other.xMm, other.xMm + other.widthMm / 2, other.xMm + other.widthMm);
      hTargets.push(other.yMm, other.yMm + other.heightMm / 2, other.yMm + other.heightMm);
    }

    const snapThreshold = 0.65;
    const vGuides: number[] = [];
    const hGuides: number[] = [];

    const xOffsets = [0, draggedEl.widthMm / 2, draggedEl.widthMm];
    let bestDx = snapThreshold;
    let snappedX = nextX;
    for (const target of vTargets) {
      for (const offset of xOffsets) {
        const diff = Math.abs(nextX + offset - target);
        if (diff <= bestDx) {
          bestDx = diff;
          snappedX = Math.round((target - offset) * 10) / 10;
        }
      }
    }
    nextX = snappedX;
    for (const target of vTargets) {
      if (xOffsets.some((offset) => Math.abs(nextX + offset - target) < 0.08)) {
        if (!vGuides.some((g) => Math.abs(g - target) < 0.08)) {
          vGuides.push(target);
        }
      }
    }

    const yOffsets = [0, draggedEl.heightMm / 2, draggedEl.heightMm];
    let bestDy = snapThreshold;
    let snappedY = nextY;
    for (const target of hTargets) {
      for (const offset of yOffsets) {
        const diff = Math.abs(nextY + offset - target);
        if (diff <= bestDy) {
          bestDy = diff;
          snappedY = Math.round((target - offset) * 10) / 10;
        }
      }
    }
    nextY = snappedY;
    for (const target of hTargets) {
      if (yOffsets.some((offset) => Math.abs(nextY + offset - target) < 0.08)) {
        if (!hGuides.some((g) => Math.abs(g - target) < 0.08)) {
          hGuides.push(target);
        }
      }
    }

    nextX = Math.max(-2, Math.min(widthMm - 2, nextX));
    nextY = Math.max(-2, Math.min(heightMm - 2, nextY));

    setActiveGuides({
      vGuides,
      hGuides,
      rect: {
        xMm: nextX,
        yMm: nextY,
        widthMm: draggedEl.widthMm,
        heightMm: draggedEl.heightMm,
      },
    });
    if (!dragState.moved && (Math.abs(nextX - dragState.origXMm) > 0.05 || Math.abs(nextY - dragState.origYMm) > 0.05)) {
      setDragState((prev) => (prev ? { ...prev, moved: true } : prev));
    }
    onMoveElement(dragState.id, nextX, nextY);
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!dragState) return;
    const didMove = dragState.moved;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    setDragState(null);
    setActiveGuides(null);
    onDragEnd?.(didMove);
  }

  const NON_TEXT_TYPES = new Set([
    "qrCode",
    "logo",
    "iconBadge",
    "accentBar",
    "divider",
    "vectorShape",
    "imageAsset",
  ]);

  function handleResizePointerDown(
    e: React.PointerEvent,
    el: CardElement,
    corner: ResizeCorner
  ) {
    if (!interactive || isPinching || !onResizeElement) return;
    e.stopPropagation();
    onDragStart?.();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setResizeState({
      id: el.id,
      corner,
      startX: e.clientX,
      startY: e.clientY,
      origXMm: el.xMm,
      origYMm: el.yMm,
      origWidthMm: el.widthMm,
      origHeightMm: el.heightMm,
      origFontSizePt: el.fontSizePt ?? 9,
      isText: !NON_TEXT_TYPES.has(el.type),
      resized: false,
    });
  }

  function handleResizePointerMove(e: React.PointerEvent) {
    if (!resizeState || !onResizeElement) return;
    if (isPinching) {
      setResizeState(null);
      return;
    }
    e.stopPropagation();
    const dxMm = (e.clientX - resizeState.startX) / pxPerMm;
    const dyMm = (e.clientY - resizeState.startY) / pxPerMm;
    const { corner, origXMm, origYMm, origWidthMm, origHeightMm } = resizeState;

    const rawW = corner.includes("e") ? origWidthMm + dxMm : origWidthMm - dxMm;
    const rawH = corner.includes("s") ? origHeightMm + dyMm : origHeightMm - dyMm;
    const ratioW = rawW / Math.max(1, origWidthMm);
    const ratioH = rawH / Math.max(0.5, origHeightMm);
    const dominantRatio =
      Math.abs(rawW - origWidthMm) / Math.max(1, origWidthMm) >=
      Math.abs(rawH - origHeightMm) / Math.max(0.5, origHeightMm)
        ? ratioW
        : ratioH;

    const minScale = Math.max(3 / Math.max(1, origWidthMm), 1.5 / Math.max(0.5, origHeightMm));
    const maxScale = Math.min(widthMm / Math.max(1, origWidthMm), heightMm / Math.max(0.5, origHeightMm));
    const scale = Math.max(minScale, Math.min(maxScale, dominantRatio));

    const nextW = Number((origWidthMm * scale).toFixed(1));
    const nextH = Number((origHeightMm * scale).toFixed(1));
    const nextX = Number(
      (corner.includes("w") ? origXMm + (origWidthMm - nextW) : origXMm).toFixed(1)
    );
    const nextY = Number(
      (corner.includes("n") ? origYMm + (origHeightMm - nextH) : origYMm).toFixed(1)
    );

    const patch: Partial<CardElement> = {
      xMm: nextX,
      yMm: nextY,
      widthMm: nextW,
      heightMm: nextH,
    };
    if (resizeState.isText && resizeState.origFontSizePt) {
      patch.fontSizePt = Math.max(
        5,
        Math.min(36, Number((resizeState.origFontSizePt * scale).toFixed(1)))
      );
    }

    if (!resizeState.resized && Math.abs(scale - 1) > 0.01) {
      setResizeState((prev) => (prev ? { ...prev, resized: true } : prev));
    }
    onResizeElement(resizeState.id, patch);
  }

  function handleResizePointerUp(e: React.PointerEvent) {
    if (!resizeState) return;
    e.stopPropagation();
    const didResize = resizeState.resized;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    setResizeState(null);
    onDragEnd?.(didResize);
  }

  const fontWeightMap: Record<string, number> = {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  };

  const cornerRadiusPx = (design.cornerRadiusMm ?? 1.5) * pxPerMm;

  return (
    <div
      ref={containerRef}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelectElement?.(null);
      }}
      className={`relative select-none overflow-hidden border border-border shadow-md ${
        interactive ? "" : "pointer-events-none"
      }`}
      style={{
        width: `${displayWidthPx}px`,
        height: `${displayHeightPx}px`,
        borderRadius: `${cornerRadiusPx}px`,
        background: getBackgroundStyle(design),
        border:
          design.frameColor && design.frameWidthMm
            ? `${design.frameWidthMm * pxPerMm}px solid ${design.frameColor}`
            : undefined,
      }}
    >
      {/* Optional subtle diagonal pinstripe texture */}
      {design.pattern === "pinstripes" && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(15,23,42,0.04) 0px, rgba(15,23,42,0.04) 1px, transparent 1px, transparent 6px)",
          }}
        />
      )}

      {/* Safe margin print guide (3 mm inset) */}
      {showSafeMargins && (
        <div
          className="pointer-events-none absolute z-30 border border-dashed border-sky-400/70"
          style={{
            left: `${3 * pxPerMm}px`,
            top: `${3 * pxPerMm}px`,
            right: `${3 * pxPerMm}px`,
            bottom: `${3 * pxPerMm}px`,
          }}
        />
      )}

      {design.elements
        .filter((el) => el.visible)
        .map((el) => {
          const isSelected = interactive && selectedElementId === el.id;
          const isBgShape =
            (el.type === "vectorShape" || el.type === "imageAsset") &&
            el.widthMm >= widthMm - 5;
          const left = el.xMm * pxPerMm;
          const top = el.yMm * pxPerMm;
          const width = el.widthMm * pxPerMm;
          const height = el.heightMm * pxPerMm;
          const fontSizePx = (el.fontSizePt ?? 9) * 0.352778 * pxPerMm;

          return (
            <div
              key={el.id}
              onPointerDown={(e) => handlePointerDown(e, el)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onClick={(e) => {
                if (interactive && !isBgShape) e.stopPropagation();
              }}
              style={{
                position: "absolute",
                left: `${left}px`,
                top: `${top}px`,
                width: `${width}px`,
                height: `${height}px`,
                pointerEvents: !interactive || isBgShape ? "none" : "auto",
                touchAction: interactive && !isBgShape ? "none" : undefined,
                cursor: interactive && !isBgShape ? "move" : "default",
                outline: isSelected ? "1.5px solid #2563EB" : "none",
                outlineOffset: "2px",
                borderRadius: el.borderRadiusMm
                  ? `${el.borderRadiusMm * pxPerMm}px`
                  : undefined,
                opacity: el.opacity ?? 1,
              }}
            >
              {el.type === "imageAsset" && el.imageUrl ? (
                <img
                  src={el.imageUrl}
                  alt={el.label}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                  style={{
                    borderRadius: el.borderRadiusMm
                      ? `${el.borderRadiusMm * pxPerMm}px`
                      : undefined,
                  }}
                  draggable={false}
                />
              ) : el.type === "vectorShape" && el.svgPath ? (
                <svg
                  viewBox={`0 0 ${el.widthMm} ${el.heightMm}`}
                  preserveAspectRatio="none"
                  className="h-full w-full"
                >
                  <path
                    d={el.svgPath}
                    fill={el.backgroundColor ?? design.accentColor}
                  />
                </svg>
              ) : el.type === "iconBadge" ? (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{
                    backgroundColor:
                      el.badgeShape === "outline-circle"
                        ? "transparent"
                        : el.backgroundColor ?? design.accentColor,
                    border:
                      el.badgeShape === "outline-circle"
                        ? `1.5px solid ${el.backgroundColor ?? design.accentColor}`
                        : undefined,
                    borderRadius:
                      el.badgeShape === "diamond"
                        ? "2px"
                        : el.badgeShape === "square"
                        ? "3px"
                        : "9999px",
                    transform:
                      el.badgeShape === "diamond" ? "rotate(45deg)" : undefined,
                  }}
                >
                  <div
                    style={{
                      transform:
                        el.badgeShape === "diamond"
                          ? "rotate(-45deg)"
                          : undefined,
                    }}
                  >
                    {renderBadgeIcon(
                      el.iconName,
                      Math.max(8, Math.min(width, height) * 0.55),
                      el.iconColor ?? "#FFFFFF"
                    )}
                  </div>
                </div>
              ) : el.type === "accentBar" || el.type === "divider" ? (
                <div
                  className="h-full w-full"
                  style={{
                    backgroundColor: el.backgroundColor ?? design.accentColor,
                    borderRadius: el.borderRadiusMm
                      ? `${el.borderRadiusMm * pxPerMm}px`
                      : undefined,
                    boxShadow: el.shadow
                      ? "0 6px 16px rgba(0, 0, 0, 0.25)"
                      : undefined,
                  }}
                />
              ) : el.type === "qrCode" ? (
                <div className="flex h-full w-full items-center justify-center rounded bg-white p-1 shadow-xs">
                  {qrSvg ? (
                    <div
                      className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
                      dangerouslySetInnerHTML={{ __html: qrSvg }}
                    />
                  ) : (
                    <QrCode className="h-full w-full text-slate-900" />
                  )}
                </div>
              ) : el.type === "profilePhoto" ? (
                profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt="Profile"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    style={{
                      borderRadius: el.borderRadiusMm
                        ? `${el.borderRadiusMm * pxPerMm}px`
                        : "9999px",
                    }}
                    draggable={false}
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center bg-slate-200 text-xs font-bold text-slate-700"
                    style={{
                      borderRadius: el.borderRadiusMm
                        ? `${el.borderRadiusMm * pxPerMm}px`
                        : "9999px",
                    }}
                  >
                    {(profile.fullName || "YN").slice(0, 2).toUpperCase()}
                  </div>
                )
              ) : el.type === "companyLogo" ? (
                profile.companyLogo ? (
                  <img
                    src={profile.companyLogo}
                    alt="Logo"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                    draggable={false}
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center rounded border border-current/25 text-[9px] font-bold tracking-wider"
                    style={{ color: el.color ?? design.textColor }}
                  >
                    LOGO
                  </div>
                )
              ) : (
                <AutoFitText
                  text={resolveElementText(el, profile)}
                  elementType={el.type}
                  fontFamily={el.fontFamily ?? "Inter, sans-serif"}
                  fontSizePx={fontSizePx}
                  fontWeight={fontWeightMap[el.fontWeight ?? "normal"] ?? 400}
                  color={el.color ?? design.textColor}
                  align={el.align ?? "left"}
                  letterSpacingEm={el.letterSpacingEm}
                />
              )}

              {/* 4 Corner Resize Handles when Selected */}
              {isSelected && onResizeElement && (
                <>
                  {(
                    [
                      ["nw", "-top-2 -left-2 cursor-nwse-resize"],
                      ["ne", "-top-2 -right-2 cursor-nesw-resize"],
                      ["sw", "-bottom-2 -left-2 cursor-nesw-resize"],
                      ["se", "-bottom-2 -right-2 cursor-nwse-resize"],
                    ] as const
                  ).map(([corner, posClass]) => (
                    <div
                      key={corner}
                      onPointerDown={(e) => handleResizePointerDown(e, el, corner)}
                      onPointerMove={handleResizePointerMove}
                      onPointerUp={handleResizePointerUp}
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute z-40 flex h-4 w-4 items-center justify-center ${posClass}`}
                      style={{ touchAction: "none" }}
                      title="Drag to resize"
                    >
                      <span className="h-2.5 w-2.5 rounded-xs border border-blue-600 bg-white shadow-xs" />
                    </div>
                  ))}

                  {resizeState?.id === el.id && (
                    <div className="pointer-events-none absolute -top-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[9px] font-medium text-white shadow">
                      {!NON_TEXT_TYPES.has(el.type)
                        ? `${el.fontSizePt ?? 9}pt`
                        : `${el.widthMm}×${el.heightMm}mm`}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}

      {/* Live Smart Measure & Alignment Guides while dragging */}
      {interactive && activeGuides && (
        <div className="pointer-events-none absolute inset-0 z-50">
          {activeGuides.vGuides.map((xMm, idx) => (
            <div
              key={`vg-${idx}`}
              className="absolute top-0 bottom-0"
              style={{
                left: `${xMm * pxPerMm}px`,
                borderLeft: "1px dashed #EC4899",
              }}
            />
          ))}
          {activeGuides.hGuides.map((yMm, idx) => (
            <div
              key={`hg-${idx}`}
              className="absolute left-0 right-0"
              style={{
                top: `${yMm * pxPerMm}px`,
                borderTop: "1px dashed #EC4899",
              }}
            />
          ))}

          {/* Left margin measure line */}
          {activeGuides.rect.xMm > 1 && (
            <div
              className="absolute flex items-center"
              style={{
                left: 0,
                width: `${activeGuides.rect.xMm * pxPerMm}px`,
                top: `${(activeGuides.rect.yMm + activeGuides.rect.heightMm / 2) * pxPerMm}px`,
                borderTop: "1px solid #06B6D4",
              }}
            >
              <span className="mx-auto -translate-y-2.5 rounded bg-cyan-600 px-1 py-0.5 font-mono text-[9px] font-semibold text-white shadow-xs">
                {activeGuides.rect.xMm.toFixed(1)}mm
              </span>
            </div>
          )}

          {/* Top margin measure line */}
          {activeGuides.rect.yMm > 1 && (
            <div
              className="absolute flex justify-center"
              style={{
                top: 0,
                height: `${activeGuides.rect.yMm * pxPerMm}px`,
                left: `${(activeGuides.rect.xMm + activeGuides.rect.widthMm / 2) * pxPerMm}px`,
                borderLeft: "1px solid #06B6D4",
              }}
            >
              <span className="my-auto -translate-x-1/2 rounded bg-cyan-600 px-1 py-0.5 font-mono text-[9px] font-semibold text-white shadow-xs">
                {activeGuides.rect.yMm.toFixed(1)}mm
              </span>
            </div>
          )}

          {/* Live X / Y coordinate badge */}
          <div
            className="absolute rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[9px] font-medium text-white shadow"
            style={{
              left: `${Math.min(displayWidthPx - 96, Math.max(4, activeGuides.rect.xMm * pxPerMm))}px`,
              top: `${Math.max(4, activeGuides.rect.yMm * pxPerMm - 18)}px`,
            }}
          >
            X:{activeGuides.rect.xMm.toFixed(1)} · Y:{activeGuides.rect.yMm.toFixed(1)}mm
          </div>
        </div>
      )}
    </div>
  );
}
