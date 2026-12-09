"use client";

import { useEffect, useRef, useState } from "react";
import type { CardSideDesign } from "@/types/card-design";
import {
  CardCanvas,
  type CardProfilePreviewData,
} from "@/components/designer/card-canvas";

export function ResponsiveCardPreview({
  design,
  profile,
  qrSvg,
  widthMm,
  heightMm,
  maxWidthPx = 340,
}: {
  design: CardSideDesign;
  profile: CardProfilePreviewData;
  qrSvg?: string | null;
  widthMm: number;
  heightMm: number;
  maxWidthPx?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [displayWidthPx, setDisplayWidthPx] = useState(maxWidthPx);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const available = Math.floor(el.clientWidth);
      if (available > 0) {
        setDisplayWidthPx(Math.min(maxWidthPx, available));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidthPx]);

  return (
    <div ref={wrapRef} className="w-full max-w-[340px]">
      <CardCanvas
        design={design}
        profile={profile}
        qrSvg={qrSvg}
        widthMm={widthMm}
        heightMm={heightMm}
        displayWidthPx={displayWidthPx}
      />
    </div>
  );
}

