"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ss40Logo } from "@/components/brand/ss40-logo";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname === "/register";
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex h-dvh flex-col overflow-hidden bg-[#f1ece1] text-[#070b18] lg:grid lg:grid-cols-2"
        style={{ fontFamily: "Manrope, system-ui, sans-serif" }}
      >
        {/* Royal Blue Brand Panel (Slides Left <-> Right on Desktop; Compact Strip on Mobile) */}
        <motion.aside
          layout
          transition={{ duration: 0.55, ease: EASE }}
          className={`relative flex shrink-0 flex-col justify-between overflow-hidden bg-[#1f45d8] text-white px-5 py-3.5 lg:h-dvh lg:px-[4.5vw] lg:py-8 ${
            isRegister ? "lg:order-2" : "lg:order-1"
          }`}
        >
          {/* Top row: Brand logo (+ Back to Home on mobile so it fits 100dvh) */}
          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-bold tracking-[0.02em] text-white lg:text-lg"
            >
              <Ss40Logo className="h-7 w-7 rounded-lg shadow-xs lg:h-8 lg:w-8" />
              <span>SS40 Cards</span>
            </Link>
            <Link
              href="/"
              className="rounded-full border border-white/30 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#1f45d8] lg:hidden"
            >
              Back to Home
            </Link>
          </div>

          {/* Headline & Subtitle */}
          <div className="relative z-10 mt-2 lg:my-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={isRegister ? "reg-copy" : "login-copy"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <h2
                  className="uppercase leading-none tracking-tight text-[28px] lg:text-[clamp(42px,4.8vw,78px)]"
                  style={{ fontFamily: "Anton, Impact, sans-serif" }}
                >
                  {isRegister ? (
                    <>
                      Design once.
                      <br className="hidden lg:inline" />{" "}
                      <span className="lg:inline">Update anytime.</span>
                    </>
                  ) : (
                    <>
                      Your card.
                      <br className="hidden lg:inline" />{" "}
                      <span className="lg:inline">Your profile.</span>
                    </>
                  )}
                </h2>
                <p className="mt-1.5 max-w-[360px] text-xs leading-relaxed text-white/90 lg:mt-4 lg:text-[15px] lg:leading-[1.65]">
                  {isRegister
                    ? "Create your studio account to design print-ready cards and live QR profiles."
                    : "Manage your digital profiles, visiting cards, and QR codes in one studio."}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 3D Floating Card (Desktop only) — Flips Front <-> Back QR */}
          <div
            className="relative hidden h-[195px] w-full lg:block"
            style={{ perspective: "1200px" }}
          >
            <motion.div
              animate={
                prefersReducedMotion
                  ? { y: 0 }
                  : {
                      y: [0, -10, 0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 5, repeat: Infinity, ease: "easeInOut" }
              }
              className="absolute left-0 top-1 w-[min(320px,74%)]"
              style={{ aspectRatio: "1.75", perspective: "1200px" }}
            >
              <motion.div
                animate={{
                  rotateY: isRegister ? 180 : 0,
                  rotateX: isRegister ? 10 : 12,
                  rotateZ: isRegister ? 4 : -5,
                }}
                transition={{ duration: 0.65, ease: EASE }}
                className="relative h-full w-full"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Card Front */}
                <div
                  className="absolute inset-0 flex flex-col justify-between rounded-2xl bg-[#101a45] p-5 text-white shadow-[0_28px_48px_-16px_rgba(0,0,0,0.65)]"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div className="text-[10px] font-bold tracking-[0.3em] text-[#ffc46b]">
                    SS40 STUDIO
                  </div>
                  <div>
                    <div className="text-xl font-bold tracking-tight">
                      Your Name
                    </div>
                    <div className="mt-0.5 text-xs text-white/80">
                      Brand Strategist
                    </div>
                  </div>
                  <div className="text-xs text-white/80">you@company.com</div>
                </div>

                {/* Card Back (QR Side) */}
                <div
                  className="absolute inset-0 flex items-center justify-between rounded-2xl bg-[#101a45] p-5 text-white shadow-[0_28px_48px_-16px_rgba(0,0,0,0.65)]"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <div className="flex h-full flex-col justify-between">
                    <div className="text-[10px] font-bold tracking-[0.3em] text-[#ffc46b]">
                      SS40 STUDIO
                    </div>
                    <div>
                      <div className="text-sm font-bold">Scan Digital Card</div>
                      <div className="mt-0.5 text-[11px] text-white/75">
                        ss40network.com
                      </div>
                    </div>
                  </div>
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white p-2">
                    <svg
                      viewBox="0 0 36 36"
                      className="h-full w-full text-[#101a45]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M2 2h12v12H2V2zm3 3v6h6V5H5zm2 2h2v2H7V7zm15-5h12v12H22V2zm3 3v6h6V5h-6zm2 2h2v2h-2V7zM2 22h12v12H2V22zm3 3v6h6v-6H5zm2 2h2v2H7v-2zm10-9h3v3h-3v-3zm5 0h3v3h-3v-3zm-5 5h3v3h-3v-3zm5 3h3v3h-3v-3zm5-3h3v3h-3v-3zm-5 5h3v3h-3v-3zm5 0h3v3h-3v-3zm5 0h3v3h-3v-3zm-10-16h3v3h-3V9zm0-5h3v3h-3V4z" />
                    </svg>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.aside>

        {/* Form Area */}
        <motion.main
          layout
          transition={{ duration: 0.55, ease: EASE }}
          className={`flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-3 lg:h-dvh lg:px-[4.5vw] lg:py-7 ${
            isRegister ? "lg:order-1" : "lg:order-2"
          }`}
        >
          <div className="hidden justify-end lg:flex">
            <Link
              href="/"
              className="rounded-full border border-[#070b18]/20 px-4 py-2 text-[13px] font-bold text-[#070b18] transition-colors hover:bg-[#070b18] hover:text-white"
            >
              Back to Home
            </Link>
          </div>

          <div className="my-auto mx-auto w-full max-w-[430px] py-1 lg:py-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, x: isRegister ? -24 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isRegister ? 24 : -24 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.main>
      </div>
    </MotionConfig>
  );
}

