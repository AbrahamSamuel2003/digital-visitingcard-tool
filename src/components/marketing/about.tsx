"use client";

import { useEffect, useRef } from "react";

const STATEMENT_WORDS =
  "SS40 NETWORK builds tools for professional networking. SS40 Cards keeps what people like about a printed card and removes the part that goes out of date: when your details change, you edit your profile and the same card keeps working.".split(
    /\s+/
  );

export function AboutSection() {
  const paraRef = useRef<HTMLParagraphElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const para = paraRef.current;
    if (!para) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));

    const update = () => {
      const h = window.innerHeight;
      const lit = still
        ? STATEMENT_WORDS.length
        : clamp((h * 0.85 - para.getBoundingClientRect().top) / (h * 0.6)) *
          STATEMENT_WORDS.length;

      wordRefs.current.forEach((w, i) => {
        if (!w) return;
        w.style.opacity = i < lit ? "1" : "0.18";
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
      id="about"
      className="relative bg-[#101A45] px-[7vw] py-[14vh] text-white"
    >
      <div className="mx-auto max-w-[1280px]">
        <h2 className="font-anton text-[clamp(40px,6.5vw,104px)] uppercase leading-[1.04]">
          Made for people who still hand over a card
        </h2>

        <p
          ref={paraRef}
          className="font-manrope mb-[10vh] mt-[6vh] max-w-[1100px] text-[clamp(24px,3.6vw,54px)] font-bold leading-[1.35]"
        >
          {STATEMENT_WORDS.map((word, idx) => (
            <span
              key={idx}
              ref={(el) => {
                wordRefs.current[idx] = el;
              }}
              className="transition-opacity duration-300"
              style={{ opacity: 0.18 }}
            >
              {word}{" "}
            </span>
          ))}
        </p>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="border-t-2 border-[#FFC46B] pt-6">
            <h3 className="font-manrope mb-2.5 text-[clamp(20px,2.2vw,28px)] font-bold">
              Print first
            </h3>
            <p className="font-manrope text-[15.5px] leading-[1.7] text-white/85">
              Front and back layouts, print-ready PDF, and a live preview before
              you download.
            </p>
          </div>

          <div className="border-t-2 border-[#FFC46B] pt-6">
            <h3 className="font-manrope mb-2.5 text-[clamp(20px,2.2vw,28px)] font-bold">
              Always current
            </h3>
            <p className="font-manrope text-[15.5px] leading-[1.7] text-white/85">
              The QR code links to your digital profile, so edits show up
              without a reprint.
            </p>
          </div>

          <div className="border-t-2 border-[#FFC46B] pt-6">
            <h3 className="font-manrope mb-2.5 text-[clamp(20px,2.2vw,28px)] font-bold">
              Easy to receive
            </h3>
            <p className="font-manrope text-[15.5px] leading-[1.7] text-white/85">
              Scan with the phone camera, read the profile, and save the contact
              in one tap.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
