"use client";

import { GetStartedButton } from "@/components/marketing/get-started-button";
import { HeroFlippableCard } from "@/components/marketing/landing-card";

export function Hero() {
  return (
    <section
      id="top"
      className="landing-stick z-[1] relative overflow-x-clip bg-[#F8FAFC] text-slate-900"
      style={{
        backgroundImage:
          "radial-gradient(circle at 75% 25%, rgba(59, 130, 246, 0.12), transparent 55%), radial-gradient(rgba(148, 163, 184, 0.3) 1px, transparent 1.2px)",
        backgroundSize: "100% 100%, 26px 26px",
      }}
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-5 pb-24 pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pb-28 lg:pt-16">
        <div className="flex min-w-0 flex-col gap-7">
          <h1 className="font-serif-display text-[clamp(44px,6.2vw,88px)] leading-[0.98] tracking-[-0.015em] text-slate-900">
            The visiting card that{" "}
            <em className="text-blue-600">opens</em> your whole profile.
          </h1>

          <p className="font-manrope max-w-[520px] text-[18px] leading-[1.6] text-slate-600 sm:text-[19px]">
            Design a premium print card, add a QR code that links to your digital
            profile, and update your details any time without reprinting.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <GetStartedButton
              size="lg"
              className="min-h-[48px] rounded-full bg-blue-600 px-7 text-[15px] font-bold text-white shadow-sm hover:-translate-y-0.5 hover:bg-blue-700"
              guestLabel="Get Started"
              authenticatedLabel="Open Card Studio"
            />
            <a
              href="#how"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-slate-300 bg-white px-6 text-[15px] font-bold text-slate-800 transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-700"
            >
              Explore How It Works
            </a>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {["Front & back design", "Print-ready PDF", "Save contact"].map(
              (tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-mono text-xs text-slate-600 shadow-2xs"
                >
                  {tag}
                </span>
              )
            )}
          </div>
        </div>

        {/* Hero Visual: Hover-to-flip card (Your Name) + Mobile Profile Preview */}
        <HeroFlippableCard />
      </div>
    </section>
  );
}
