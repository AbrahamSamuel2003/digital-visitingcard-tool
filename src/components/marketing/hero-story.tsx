"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";

const THEMES: [string, string][] = [
  ["#101A45", "#ffffff"],
  ["#070B18", "#ffffff"],
  ["#1E293B", "#f8fafc"],
];

const STEPS = [
  {
    n: "01",
    title: "Create your profile",
    desc: "Enter your personal and professional information.",
  },
  {
    n: "02",
    title: "Design your card",
    desc: "Select a template and customize your visiting card.",
  },
  {
    n: "03",
    title: "Generate QR code",
    desc: "A QR code linked to your digital profile is created automatically.",
  },
  {
    n: "04",
    title: "Share & connect",
    desc: "Download your card, print it, and let people scan it.",
  },
];

function buildSampleQrSvg(): { cells: Array<{ x: number; y: number }>; finders: Array<[number, number]> } {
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

export function HeroStory() {
  const { data: session } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const primaryHref = isAuthenticated ? "/dashboard" : "/register";
  const primaryLabel = isAuthenticated ? "Open Card Studio" : "Get Started";

  const storyRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const giantRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);
  const faceRefs = useRef<Array<HTMLDivElement | null>>([]);

  const hoveredRef = useRef(false);
  const hoverProgressRef = useRef(0);

  const qrData = useMemo(() => buildSampleQrSvg(), []);

  useEffect(() => {
    const story = storyRef.current;
    const card = cardRef.current;
    const scene = sceneRef.current;
    const light = lightRef.current;
    const giant = giantRef.current;
    const intro = introRef.current;
    const nameEl = nameRef.current;
    const phone = phoneRef.current;
    if (!story || !card || !scene || !light || !giant || !intro || !nameEl || !phone) {
      return;
    }

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (v: number) => v * v * (3 - 2 * v);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;

    let current = 0;
    let target = 0;
    let mx = 0;
    let my = 0;
    let rafId = 0;

    const read = () => {
      const denom = Math.max(1, story.offsetHeight - window.innerHeight);
      target = clamp(-story.getBoundingClientRect().top / denom) * 5;
    };

    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };

    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    window.addEventListener("pointermove", onPointerMove);

    const frame = (t: number) => {
      current = still ? target : mix(current, target, 0.09);
      hoverProgressRef.current = still
        ? hoveredRef.current
          ? 1
          : 0
        : mix(hoverProgressRef.current, hoveredRef.current ? 1 : 0, 0.12);

      const s = current;
      const mobile = window.innerWidth <= 800;
      const out = ease(clamp(s));
      const flip = ease(clamp((s - 2.7) / 0.6));
      const share = ease(clamp((s - 3.8) / 0.6));

      light.style.clipPath = `circle(${out * 150}% at 50% 55%)`;
      giant.style.transform = `translateY(${-out * 70}vh) scale(${1 + out * 0.3})`;
      intro.style.opacity = String(1 - clamp(s * 2.5));
      intro.style.visibility = s > 0.4 ? "hidden" : "visible";

      const x = mobile ? 0 : mix(0, mix(18, 6, share), out);
      const y = mobile ? mix(0, mix(-20, 6, share), out) : share * 8;
      scene.style.transform = `translate(${x}vw,${y}vh) scale(${
        mix(1, mobile ? 0.9 : 1.08, out) * mix(1, 0.8, share)
      })`;

      const floatVal = still ? 0 : Math.sin(t / 1100) * (1 - out * 0.6);
      const hoverFlipDeg = hoverProgressRef.current * (1 - out) * 180;
      const ry =
        out * 360 +
        flip * 180 +
        hoverFlipDeg +
        (still ? 0 : mx * 18) +
        mix(-18, -8, out);
      const rx = mix(14, 6, out) - (still ? 0 : my * 14) + floatVal * 3;
      const rz = mix(-8, 0, out) - share * 8;
      card.style.transform = `translateY(${floatVal * 10}px) rotateX(${rx}deg) rotateZ(${rz}deg) rotateY(${ry}deg)`;

      stepRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = s - (i + 1.4);
        const o = i === 3 && d > 0 ? 1 : clamp((0.65 - Math.abs(d)) * 4);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(i === 3 && d > 0 ? 0 : -d) * 60}px)`;
      });

      const full = nameEl.dataset.text || "Your Name";
      const typed =
        s > 1 && s < 2
          ? full.slice(0, Math.ceil(clamp((s - 1) / 0.6) * full.length)) || " "
          : full;
      if (nameEl.textContent !== typed) nameEl.textContent = typed;

      const th =
        THEMES[s > 2 && s < 2.8 ? Math.min(2, Math.floor(((s - 2) / 0.8) * 3)) : 0];
      faceRefs.current.forEach((f) => {
        if (!f) return;
        f.style.setProperty("--story-bg", th[0]);
        f.style.setProperty("--story-fg", th[1]);
      });

      phone.style.opacity = String(share);
      phone.style.transform = `translateY(${(1 - share) * 60}vh) rotate(${
        (1 - share) * 12 + 3
      }deg)`;

      rafId = requestAnimationFrame(frame);
    };

    read();
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const scrollToStepOne = (e: React.MouseEvent) => {
    e.preventDefault();
    const story = storyRef.current;
    if (!story) return;
    window.scrollTo({
      top: story.offsetTop + window.innerHeight * 1.45,
      behavior: "smooth",
    });
  };

  return (
    <section ref={storyRef} id="story" className="story-root z-[1]">
      {/* Anchor for Navbar #how link */}
      <div id="how" className="pointer-events-none absolute top-[145vh] h-px w-px" />

      <div className="story-stage" id="top">
        <div ref={lightRef} className="story-light" />

        <h1 ref={giantRef} className="story-giant">
          Visiting<span>Card</span>
        </h1>

        <div ref={introRef} className="story-intro">
          <p className="max-w-[380px] text-[15px] leading-[1.6] text-white/95 sm:text-base">
            The visiting card that opens your whole profile. Print it once, and
            update your digital details any time.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={primaryHref}
              className="inline-block rounded-full border border-[#f1ece1] bg-[#f1ece1] px-6 py-3 text-sm font-bold text-[#070b18] transition-transform hover:-translate-y-0.5"
            >
              {primaryLabel}
            </Link>
            <a
              href="#how"
              onClick={scrollToStepOne}
              className="inline-block rounded-full border border-white/65 px-6 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-white/10"
            >
              Explore How It Works
            </a>
          </div>
        </div>

        {/* 3D Card (mouse-reactive + hover-to-flip on hero + scroll choreographed) */}
        <div
          ref={sceneRef}
          className="story-scene cursor-pointer"
          onMouseEnter={() => {
            hoveredRef.current = true;
          }}
          onMouseLeave={() => {
            hoveredRef.current = false;
          }}
        >
          <div ref={cardRef} className="story-card">
            <div
              ref={(el) => {
                faceRefs.current[0] = el;
              }}
              className="story-face !p-0"
              style={{ "--story-bg": "#101A45", "--story-fg": "#ffffff" } as React.CSSProperties}
            >
              {/* Finance Group Geometric SVG Accents (Warm Gold #FFC46B) */}
              <svg
                viewBox="0 0 89 51"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M 0 0 L 29 0 L 29 8 L 13 8 L 26 21 L 20 27 L 8 15 L 8 30 L 0 30 Z"
                  fill="#FFC46B"
                />
                <path d="M 58 51 A 14 14 0 0 1 86 51 Z" fill="#FFC46B" />
              </svg>

              {/* Company & Name (Right Column) */}
              <div className="absolute left-[42.7%] right-[6%] top-[13.7%]">
                <div className="text-[2.8cqw] font-semibold uppercase tracking-[0.14em] text-[#FFC46B]">
                  SS40 STUDIO
                </div>
                <div
                  ref={nameRef}
                  data-text="Your Name"
                  className="mt-[2.2cqw] text-[7.8cqw] font-bold leading-tight text-white"
                >
                  Your Name
                </div>
                <div className="mt-[0.8cqw] text-[3cqw] font-medium text-[#F1ECE1]/85">
                  Brand Strategist
                </div>
              </div>

              {/* Contact Stack (Bottom-Left) */}
              <div className="absolute bottom-[8.5%] left-[5.6%] space-y-[0.7cqw] text-[2.7cqw] leading-snug">
                <div className="text-white">+91 90000 00000</div>
                <div className="text-[#F1ECE1]/85">you@company.com</div>
                <div className="text-[#F1ECE1]/70">Chennai, India</div>
              </div>

              {/* Website inside Warm Gold Semicircle (Bottom-Right) */}
              <div className="absolute bottom-[4.5%] left-[65%] w-[27%] text-center text-[2.3cqw] font-semibold text-[#101A45]">
                ss40network.com
              </div>
            </div>

            <div
              className="story-face story-back !p-0"
              style={{
                background: "#F1ECE1",
                color: "#101A45",
                borderColor: "rgba(16, 26, 69, 0.14)",
              }}
            >
              {/* Finance Group Geometric Back SVG (Warm Gold Sun Circle) */}
              <svg
                viewBox="0 0 89 51"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle cx="48" cy="20" r="15" fill="#FFC46B" />
              </svg>

              <div className="absolute left-[6.7%] top-[19.6%] text-[6.8cqw] font-bold leading-none text-[#101A45]">
                SS40 STUDIO
              </div>

              <div className="absolute bottom-[12%] right-[9%] h-[44cqw] max-h-[44%] aspect-square rounded-[1.8cqw] bg-white p-[1.8cqw] shadow-xs">
                <svg
                  viewBox="0 0 21 21"
                  fill="#101A45"
                  className="block h-full w-full"
                  role="img"
                  aria-label="Sample QR code"
                >
                  {qrData.cells.map((c, idx) => (
                    <rect
                      key={idx}
                      x={c.x}
                      y={c.y}
                      width="1"
                      height="1"
                    />
                  ))}
                  {qrData.finders.map(([fx, fy], idx) => (
                    <path
                      key={idx}
                      fillRule="evenodd"
                      d={`M${fx} ${fy}h7v7h-7zM${fx + 1} ${fy + 1}v5h5v-5zM${fx + 2} ${fy + 2}h3v3h-3z`}
                    />
                  ))}
                </svg>
              </div>

              <div className="absolute bottom-[13.7%] left-[6.7%] text-[2.8cqw] font-semibold text-[#101A45]">
                ss40network.com
              </div>
            </div>
          </div>
        </div>

        {/* Steps 01 - 04 */}
        {STEPS.map((st, idx) => (
          <article
            key={st.n}
            ref={(el) => {
              stepRefs.current[idx] = el;
            }}
            className="story-step"
          >
            <b>{st.n}</b>
            <h2>{st.title}</h2>
            <p className="text-[15px] leading-[1.7] text-[#454b60]">{st.desc}</p>
          </article>
        ))}

        {/* Smartphone Digital Profile Preview (Step 04) */}
        <div ref={phoneRef} className="story-phone">
          <div className="mx-auto mb-3.5 h-[70px] w-[70px] rounded-full bg-[#1f45d8]" />
          <strong className="block text-base">Your Name</strong>
          <div className="text-xs text-[#454b60]">Brand Strategist</div>
          <span className="my-4 inline-block rounded-full bg-[#1f45d8] px-6 py-2.5 text-xs font-bold text-white">
            Save Contact
          </span>
          <div className="border-t border-black/10 py-3 text-xs">
            you@company.com
          </div>
          <div className="border-t border-black/10 py-3 text-xs">
            ss40network.com
          </div>
        </div>
      </div>
    </section>
  );
}

