"use client";

import { useEffect, useMemo, useRef } from "react";
import { CardBackFace, CardFrontFace } from "@/components/marketing/landing-card";

function buildQrCells() {
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      const corner = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!corner && (x * 7 + y * 13 + x * y * 3) % 5 < 2) {
        cells.push({ x, y });
      }
    }
  }
  const finders: Array<[number, number]> = [
    [0, 0],
    [14, 0],
    [0, 14],
  ];
  return { cells, finders };
}

export function ProductDemo() {
  const demoRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const qr = useMemo(() => buildQrCells(), []);

  const qrPath = useMemo(() => {
    let d = "";
    for (const c of qr.cells) d += `M${c.x} ${c.y}h1v1h-1z`;
    for (const [fx, fy] of qr.finders) {
      d += `M${fx} ${fy}h7v7h-7zM${fx + 1} ${fy + 1}v5h5v-5zM${fx + 2} ${fy + 2}h3v3h-3z`;
    }
    return d;
  }, [qr]);

  useEffect(() => {
    const demo = demoRef.current;
    const track = trackRef.current;
    if (!demo || !track) return;

    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const update = () => {
      const h = window.innerHeight;
      const denom = Math.max(1, demo.offsetHeight - h);
      const d = clamp(-demo.getBoundingClientRect().top / denom);
      const maxShift = Math.max(
        0,
        track.scrollWidth - document.documentElement.clientWidth
      );
      track.style.transform = `translateX(${-d * maxShift}px)`;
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
      ref={demoRef}
      id="demo"
      className="relative h-[400vh] bg-[#F1ECE1] text-[#070B18]"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-[5vh] overflow-hidden">
        <header className="px-[7vw]">
          <h2 className="font-anton text-[clamp(34px,min(5vw,9vh),80px)] uppercase leading-[1.04]">
            From the desk to the phone
          </h2>
        </header>

        <div
          ref={trackRef}
          className="flex w-max gap-[3vw] px-[7vw] will-change-transform"
        >
          {/* Panel 1: Physical card front */}
          <article className="w-[min(520px,82vw)] flex-none">
            <div className="grid h-[min(340px,38vh)] place-items-center overflow-hidden rounded-[28px] bg-[#1F45D8] text-white">
              <div className="landing-cw w-[72%] max-w-[340px] -rotate-6">
                <CardFrontFace name="Your Name" />
              </div>
            </div>
            <h3 className="font-manrope mb-1.5 mt-5 text-[21px] font-bold">
              Physical card: front
            </h3>
            <p className="font-manrope text-[15px] leading-[1.6] text-[#454B60]">
              Name, role and contact details on a clean layout, ready for print.
            </p>
          </article>

          {/* Panel 2: Physical card back */}
          <article className="w-[min(520px,82vw)] flex-none">
            <div className="grid h-[min(340px,38vh)] place-items-center overflow-hidden rounded-[28px] bg-[#101A45] text-white">
              <div className="landing-cw w-[72%] max-w-[340px] -rotate-6">
                <div
                  className="landing-flip"
                  style={{ transform: "rotateY(180deg)" }}
                >
                  <CardBackFace qrPath={qrPath} />
                </div>
              </div>
            </div>
            <h3 className="font-manrope mb-1.5 mt-5 text-[21px] font-bold">
              Physical card: back
            </h3>
            <p className="font-manrope text-[15px] leading-[1.6] text-[#454B60]">
              The QR code is generated from your profile link.
            </p>
          </article>

          {/* Panel 3: QR code scanning */}
          <article className="w-[min(520px,82vw)] flex-none">
            <div className="grid h-[min(340px,38vh)] place-items-center overflow-hidden rounded-[28px] bg-[#1F45D8] text-white">
              <div className="relative grid aspect-square w-[min(190px,24vh)] place-items-center rounded-[24px] border-[3px] border-[#FFC46B]">
                <div className="h-[68%] w-[68%] rounded-[10px] bg-white p-2 text-[#070B18]">
                  <svg
                    viewBox="0 0 21 21"
                    shapeRendering="crispEdges"
                    className="block h-full w-full"
                    role="img"
                    aria-label="QR code being scanned"
                  >
                    <path d={qrPath} fill="currentColor" />
                  </svg>
                </div>
                <i className="landing-scanline absolute left-[8%] right-[8%] h-[3px] bg-[#FFC46B]" />
              </div>
            </div>
            <h3 className="font-manrope mb-1.5 mt-5 text-[21px] font-bold">
              QR code scanning
            </h3>
            <p className="font-manrope text-[15px] leading-[1.6] text-[#454B60]">
              Anyone can point a phone camera at the card. No app to install.
            </p>
          </article>

          {/* Panel 4: Digital profile */}
          <article className="w-[min(520px,82vw)] flex-none">
            <div className="grid h-[min(340px,38vh)] place-items-center overflow-hidden rounded-[28px] bg-[#101A45] text-white">
              <div className="w-[230px] rounded-[24px] bg-white p-5 text-center text-[#070B18] shadow-xl">
                <div className="mx-auto mb-2 h-[54px] w-[54px] rounded-full bg-[#1F45D8]" />
                <strong className="block text-sm font-bold">Your Name</strong>
                <span className="my-3 inline-block rounded-full bg-[#1F45D8] px-5 py-2 text-xs font-bold text-white">
                  Save Contact
                </span>
                <div className="border-t border-black/10 py-2 text-xs">
                  you@company.com
                </div>
                <div className="border-t border-black/10 py-2 text-xs">
                  ss40network.com
                </div>
              </div>
            </div>
            <h3 className="font-manrope mb-1.5 mt-5 text-[21px] font-bold">
              Digital profile
            </h3>
            <p className="font-manrope text-[15px] leading-[1.6] text-[#454B60]">
              The full profile opens with one tap to save the contact.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
