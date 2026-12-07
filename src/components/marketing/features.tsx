"use client";

import { useEffect, useRef } from "react";
import { GetStartedButton } from "@/components/marketing/get-started-button";

const FEATURES = [
  {
    n: "01",
    title: "Professional visiting card templates",
    desc: "Start from 71+ layouts made for print, with spacing and type already balanced.",
  },
  {
    n: "02",
    title: "Front and back customization",
    desc: "Design both sides of the card: details on the front, QR code on the back.",
  },
  {
    n: "03",
    title: "Dynamic QR code",
    desc: "The code points to your profile link, so it keeps working when your details change.",
  },
  {
    n: "04",
    title: "Live preview",
    desc: "See every change on the card as you make it, before you download.",
  },
  {
    n: "05",
    title: "Print-ready PDF",
    desc: "Download a file with trim and bleed marks you can take straight to your printer.",
  },
  {
    n: "06",
    title: "Digital profile",
    desc: "A mobile-friendly page with your details, links and contact options.",
  },
  {
    n: "07",
    title: "Instant profile updates",
    desc: "Change a phone number or job title once, and every card you have handed out opens your latest details.",
  },
  {
    n: "08",
    title: "Save contact",
    desc: "People add you to their phone book with one tap after they scan.",
  },
];

export function FeaturesSection() {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));

    const update = () => {
      const cards = cardRefs.current;
      cards.forEach((c, i) => {
        if (!c) return;
        const next = cards[i + 1];
        const t = next
          ? clamp(
              1 -
                (next.getBoundingClientRect().top -
                  c.getBoundingClientRect().top) /
                  Math.max(1, c.offsetHeight)
            )
          : 0;
        c.style.transform = `scale(${1 - t * 0.05})`;
      });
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
      id="features"
      className="relative bg-[#101A45] px-[7vw] py-[12vh] text-white"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-[6vw] md:grid-cols-2">
        <header className="md:sticky md:top-[16vh]">
          <h2 className="font-anton text-[clamp(40px,6vw,96px)] uppercase leading-[1.04]">
            Everything a printed card needs
          </h2>
          <p className="font-manrope mt-5 max-w-[420px] text-[16px] leading-[1.7] text-white/85">
            And a digital profile it can open.
          </p>
          <div className="mt-7">
            <GetStartedButton
              className="min-h-[48px] rounded-full bg-[#F1ECE1] px-7 text-sm font-bold text-[#070B18] hover:bg-white"
              guestLabel="Go to Studio"
              authenticatedLabel="Go to Studio"
            />
          </div>
        </header>

        <div>
          {FEATURES.map((f, idx) => {
            const mod = idx % 3;
            const surfaceClass =
              mod === 1
                ? "bg-[#1F45D8] text-white"
                : mod === 2
                ? "bg-white text-[#070B18]"
                : "bg-[#F1ECE1] text-[#070B18]";

            return (
              <article
                key={f.n}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{
                  top: `calc(14vh + ${idx * 12}px)`,
                }}
                className={`sticky mb-[6vh] flex min-h-[260px] origin-top flex-col justify-between gap-7 rounded-[28px] p-7 shadow-[0_-14px_40px_-18px_rgba(0,0,0,0.65)] sm:min-h-[300px] sm:p-9 ${surfaceClass}`}
              >
                <em className="font-anton text-[56px] not-italic leading-none sm:text-[64px]">
                  {f.n}
                </em>
                <div>
                  <h3 className="font-manrope mb-2.5 text-[clamp(20px,2.2vw,28px)] font-bold leading-snug">
                    {f.title}
                  </h3>
                  <p className="font-manrope text-[15.5px] leading-[1.7] opacity-85">
                    {f.desc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
