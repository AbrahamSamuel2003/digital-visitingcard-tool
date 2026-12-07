"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Phone, RefreshCw } from "lucide-react";

function makeQrPath(): string {
  const N = 21;
  const g: number[][] = Array.from({ length: N }, () => new Array(N).fill(0));
  const reserved = (x: number, y: number) =>
    (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
  let seed = 40;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!reserved(x, y)) g[y][x] = rnd() > 0.52 ? 1 : 0;
    }
  }
  const finder = (ox: number, oy: number) => {
    for (let dy = 0; dy < 7; dy++) {
      for (let dx = 0; dx < 7; dx++) {
        const edge = dx === 0 || dx === 6 || dy === 0 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        g[oy + dy][ox + dx] = edge || core ? 1 : 0;
      }
    }
  };
  finder(0, 0);
  finder(14, 0);
  finder(0, 14);
  for (let i = 8; i <= 12; i++) {
    g[6][i] = i % 2 === 0 ? 1 : 0;
    g[i][6] = i % 2 === 0 ? 1 : 0;
  }
  let d = "";
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (g[y][x]) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

export function PortraitSvg({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Profile avatar">
      <rect width="100" height="100" fill="#DBEAFE" />
      <path d="M8 100c0-24 17-35 42-35s42 11 42 35z" fill="#1E3A8A" />
      <path d="M40 67l10 19 10-19z" fill="#FFFFFF" />
      <rect x="43" y="50" width="14" height="20" rx="6" fill="#C9926E" />
      <ellipse cx="50" cy="40" rx="15.5" ry="18.5" fill="#D49E7A" />
      <path
        d="M33 40c-4-21 8-29 18-28 12 1 19 11 16 29-2-10-6-15-12-17-8 3-17 4-22 16z"
        fill="#1E293B"
      />
      <circle cx="44" cy="42" r="1.4" fill="#0F172A" />
      <circle cx="56" cy="42" r="1.4" fill="#0F172A" />
      <path
        d="M45 50q5 4 10 0"
        stroke="#8C4A32"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CardFrontFace({ name = "Your Name" }: { name?: string }) {
  return (
    <div
      className="landing-cface bg-white text-slate-900"
      style={{
        boxShadow: "0 2.4cqw 6cqw rgba(15, 23, 42, 0.14)",
        border: "1px solid #DBEAFE",
      }}
    >
      {/* Light blue accent stripe & frame */}
      <div
        className="absolute inset-[2.2cqw] rounded-[2.2cqw] border border-blue-200"
        style={{
          background:
            "linear-gradient(135deg, rgba(239,246,255,0.7) 0%, rgba(255,255,255,0.96) 55%, rgba(219,234,254,0.45) 100%)",
        }}
      />
      <div className="absolute inset-0 flex flex-col justify-between p-[6.6cqw_7.4cqw]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[1.8cqw] font-mono text-[2.4cqw] uppercase tracking-[0.2em] text-blue-600">
            <svg
              viewBox="0 0 34 34"
              fill="none"
              aria-hidden="true"
              className="h-[3.6cqw] w-[3.6cqw]"
            >
              <rect
                x="1"
                y="5"
                width="32"
                height="24"
                rx="5"
                stroke="#2563EB"
                strokeWidth="2.4"
              />
              <path
                d="M7 12h10M7 17h6"
                stroke="#2563EB"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            SS40 Studio
          </div>
          <span className="rounded-full bg-blue-50 px-[2.2cqw] py-[0.6cqw] font-mono text-[2cqw] font-semibold uppercase tracking-[0.14em] text-blue-700 border border-blue-200">
            Hover to flip
          </span>
        </div>

        <div className="flex items-center gap-[4.4cqw]">
          <div
            className="h-[16cqw] w-[16cqw] flex-none overflow-hidden rounded-full bg-blue-100"
            style={{
              boxShadow: "0 0 0 0.6cqw #FFFFFF, 0 0 0 1cqw #2563EB",
            }}
          >
            <PortraitSvg />
          </div>
          <div>
            <div className="font-serif-display text-[9cqw] leading-none text-slate-900">
              {name}
            </div>
            <div className="mt-[1.8cqw] font-mono text-[2.5cqw] uppercase tracking-[0.14em] text-blue-600">
              Brand Strategist
            </div>
          </div>
        </div>

        <div className="grid gap-[1cqw] text-[2.8cqw] text-slate-600">
          <div>you@company.com</div>
          <div>+91 90000 00000</div>
          <div>Chennai, India</div>
        </div>
      </div>
    </div>
  );
}

export function CardBackFace({
  qrPath,
  slug = "card.example/your-name",
}: {
  qrPath: string;
  slug?: string;
}) {
  return (
    <div
      className="landing-cface text-white"
      style={{
        transform: "rotateY(180deg)",
        background: "linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)",
        boxShadow: "0 2.4cqw 6cqw rgba(37, 99, 235, 0.28)",
      }}
    >
      <div className="absolute inset-0 flex items-center gap-[6.4cqw] p-[6.6cqw_7.4cqw]">
        <div className="aspect-square w-[35cqw] flex-none rounded-[2.2cqw] bg-white p-[2.4cqw] text-slate-900 shadow-lg">
          <svg
            viewBox="0 0 21 21"
            shapeRendering="crispEdges"
            className="block h-full w-full"
            role="img"
            aria-label="Sample QR code"
          >
            <path d={qrPath} fill="currentColor" />
          </svg>
        </div>
        <div>
          <h4 className="font-serif-display text-[6.6cqw] leading-[1.04] text-white">
            Scan to save my contact
          </h4>
          <div className="mt-[2.4cqw] font-mono text-[2.3cqw] tracking-[0.08em] text-blue-100">
            {slug}
          </div>
          <div className="mt-[3.6cqw] font-mono text-[2.2cqw] uppercase tracking-[0.2em] text-sky-200">
            SS40 Cards
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroFlippableCard() {
  const [manualFlip, setManualFlip] = useState(false);
  const qrPath = useMemo(() => makeQrPath(), []);

  return (
    <div className="relative w-full aspect-[1/0.82] min-w-0">
      {/* Floating Front/Back Flippable Card (flips on hover OR button click) */}
      <div className="landing-float-a absolute left-0 top-[6%] w-[78%]">
        <div className="-rotate-[4deg]">
          <div
            className="landing-cw cursor-pointer"
            data-flipped={manualFlip ? "true" : "false"}
            onClick={() => setManualFlip((f) => !f)}
            title="Hover or click to flip card"
          >
            <div className="landing-flip landing-flip-hover">
              <CardFrontFace name="Your Name" />
              <CardBackFace qrPath={qrPath} />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Smartphone Preview */}
      <div className="landing-float-b absolute bottom-0 right-0 w-[31%]">
        <div className="rotate-[4deg]">
          <PhoneDigitalProfile name="Your Name" />
        </div>
      </div>

      {/* Accessible Click/Tap Flip Fallback */}
      <div className="absolute bottom-[2%] left-0 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setManualFlip((f) => !f)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-blue-200 bg-white/95 px-5 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-700 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 text-blue-600" />
          {manualFlip ? "Show front" : "Flip card"}
        </button>
      </div>
    </div>
  );
}

export function PhoneDigitalProfile({ name = "Your Name" }: { name?: string }) {
  return (
    <div className="landing-phw">
      <div
        className="absolute inset-0 rounded-[11cqw] bg-slate-900 p-[2.6cqw]"
        style={{
          boxShadow:
            "0 5cqw 12cqw rgba(15, 23, 42, 0.25), inset 0 0 0 0.4cqw rgba(255, 255, 255, 0.2)",
        }}
      >
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[8.6cqw] bg-[#F8FAFC] text-slate-900">
          <div className="absolute left-1/2 top-[2.6cqw] z-[3] h-[5.8cqw] w-[26cqw] -translate-x-1/2 rounded-full bg-slate-900" />
          <div className="relative h-[25%] flex-none bg-gradient-to-br from-blue-600 to-sky-500">
            <div className="absolute -bottom-[9.5cqw] left-[7cqw] flex h-[20cqw] w-[20cqw] items-center justify-center overflow-hidden rounded-full border-[1.4cqw] border-[#F8FAFC] bg-blue-100">
              <PortraitSvg />
            </div>
          </div>
          <div className="flex flex-col gap-[3cqw] px-[7cqw] pt-[13cqw]">
            <div>
              <div className="font-serif-display text-[9.4cqw] leading-none">
                {name}
              </div>
              <div className="mt-[1.6cqw] font-mono text-[3cqw] uppercase tracking-[0.1em] text-blue-600">
                Brand Strategist
              </div>
            </div>
            <div className="mt-[1cqw] flex gap-[2.4cqw]">
              <div className="flex flex-1 items-center justify-center rounded-full bg-blue-600 py-[3.2cqw] text-[3.7cqw] font-bold text-white">
                Save Contact
              </div>
              <div className="flex h-[11cqw] w-[11cqw] flex-none items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800">
                <Phone className="h-[5cqw] w-[5cqw]" />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 py-[3cqw] text-[3.6cqw] font-semibold">
              <span>Email</span>
              <span className="text-[3.3cqw] font-medium text-slate-500">
                you@company.com
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 py-[3cqw] text-[3.6cqw] font-semibold">
              <span>Website</span>
              <span className="text-[3.3cqw] font-medium text-slate-500">
                ss40network.com
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhoneCameraScanner() {
  const qrPath = useMemo(() => makeQrPath(), []);
  return (
    <div className="landing-phw">
      <div
        className="absolute inset-0 rounded-[11cqw] bg-slate-900 p-[2.6cqw]"
        style={{
          boxShadow:
            "0 5cqw 12cqw rgba(15, 23, 42, 0.25), inset 0 0 0 0.4cqw rgba(255, 255, 255, 0.2)",
        }}
      >
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[8.6cqw] bg-slate-950 text-white">
          <div className="absolute left-1/2 top-[2.6cqw] z-[3] h-[5.8cqw] w-[26cqw] -translate-x-1/2 rounded-full bg-black" />
          <div className="absolute left-0 right-0 top-[13cqw] text-center font-mono text-[3cqw] uppercase tracking-[0.16em] text-blue-200">
            Camera
          </div>
          <div className="absolute left-1/2 top-[44%] aspect-square w-[66%] -translate-x-1/2 -translate-y-1/2">
            <div className="absolute inset-0 rounded-[3cqw] bg-white p-[6cqw] text-slate-900 shadow-lg">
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
            <div className="absolute -left-[4cqw] -top-[4cqw] h-[12cqw] w-[12cqw] rounded-tl-[3cqw] border-l-[0.9cqw] border-t-[0.9cqw] border-sky-400" />
            <div className="absolute -right-[4cqw] -top-[4cqw] h-[12cqw] w-[12cqw] rounded-tr-[3cqw] border-r-[0.9cqw] border-t-[0.9cqw] border-sky-400" />
            <div className="absolute -bottom-[4cqw] -left-[4cqw] h-[12cqw] w-[12cqw] rounded-bl-[3cqw] border-b-[0.9cqw] border-l-[0.9cqw] border-sky-400" />
            <div className="absolute -bottom-[4cqw] -right-[4cqw] h-[12cqw] w-[12cqw] rounded-br-[3cqw] border-b-[0.9cqw] border-r-[0.9cqw] border-sky-400" />
            <div
              className="landing-scanline absolute -left-[3cqw] -right-[3cqw] h-[0.9cqw] rounded-full bg-sky-400"
              style={{ boxShadow: "0 0 4cqw 1cqw rgba(56, 189, 248, 0.7)" }}
            />
          </div>
          <div className="absolute bottom-[9cqw] left-[7cqw] right-[7cqw] flex items-center justify-between rounded-full bg-white px-[4cqw] py-[3.2cqw] text-[3.4cqw] font-bold text-slate-900">
            <span>Open card.example/your-name</span>
            <ArrowUpRight className="h-[4cqw] w-[4cqw] flex-none text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SampleCardStatic({ side }: { side: "front" | "back" }) {
  const qrPath = useMemo(() => makeQrPath(), []);
  return (
    <div className="landing-cw">
      <div
        className="landing-flip"
        style={{
          transform: side === "back" ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {side === "front" ? (
          <CardFrontFace name="Your Name" />
        ) : (
          <CardBackFace qrPath={qrPath} />
        )}
      </div>
    </div>
  );
}
