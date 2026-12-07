"use client";

import { useEffect, useMemo, useRef } from "react";
import { GetStartedButton } from "@/components/marketing/get-started-button";
import { CardBackFace, CardFrontFace } from "@/components/marketing/landing-card";

function buildQrPath(): string {
  let d = "";
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      const corner = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!corner && (x * 7 + y * 13 + x * y * 3) % 5 < 2) {
        d += `M${x} ${y}h1v1h-1z`;
      }
    }
  }
  for (const [fx, fy] of [
    [0, 0],
    [14, 0],
    [0, 14],
  ]) {
    d += `M${fx} ${fy}h7v7h-7zM${fx + 1} ${fy + 1}v5h5v-5zM${fx + 2} ${fy + 2}h3v3h-3z`;
  }
  return d;
}

export function FinalCta() {
  const ctaRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const qrPath = useMemo(() => buildQrPath(), []);

  useEffect(() => {
    const cta = ctaRef.current;
    if (!cta || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const update = () => {
      const off = cta.getBoundingClientRect().top;
      if (leftCardRef.current) {
        leftCardRef.current.style.transform = `translateY(${off * -0.22}px)`;
      }
      if (rightCardRef.current) {
        rightCardRef.current.style.transform = `translateY(${off * 0.22}px)`;
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section
      ref={ctaRef}
      className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden bg-[#1F45D8] px-[7vw] py-[14vh] text-center text-white"
    >
      {/* Floating Parallax Mini Cards */}
      <div
        ref={leftCardRef}
        className="pointer-events-none absolute -left-[5vw] top-[10%] hidden w-[min(320px,44vw)] -rotate-6 opacity-90 sm:block"
      >
        <div className="landing-cw">
          <CardFrontFace name="Your Name" />
        </div>
      </div>

      <div
        ref={rightCardRef}
        className="pointer-events-none absolute -right-[5vw] bottom-[10%] hidden w-[min(320px,44vw)] -rotate-6 opacity-90 sm:block"
      >
        <div className="landing-cw">
          <div className="landing-flip" style={{ transform: "rotateY(180deg)" }}>
            <CardBackFace qrPath={qrPath} />
          </div>
        </div>
      </div>

      <h2 className="font-anton relative z-[2] text-[clamp(52px,10vw,160px)] uppercase leading-[1.02]">
        Make the card
        <br />
        people keep
      </h2>
      <p className="font-manrope relative z-[2] mx-auto mb-8 mt-6 max-w-[440px] text-[17px] leading-[1.7] text-white/85">
        Create your profile, pick a template, and download your print-ready card
        with its QR code.
      </p>
      <div className="relative z-[2]">
        <GetStartedButton
          className="min-h-[54px] rounded-full bg-[#F1ECE1] px-10 text-[15px] font-bold text-[#070B18] shadow-lg hover:bg-white"
          guestLabel="Open Studio"
          authenticatedLabel="Open Studio"
        />
      </div>
    </section>
  );
}
