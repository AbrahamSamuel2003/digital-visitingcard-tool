"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { GetStartedButton } from "@/components/marketing/get-started-button";
import { useSession } from "@/lib/auth-client";

export function Navbar() {
  const { data: session } = useSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    let lastY = typeof window !== "undefined" ? window.scrollY : 0;
    let ticking = false;
    let frameId: number | null = null;

    const updateScrollState = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 10);

      if (currentY <= 20) {
        setIsHidden(false);
      } else {
        const diff = currentY - lastY;
        if (diff > 8 && currentY > 80) {
          setIsHidden(true);
        } else if (diff < -8) {
          setIsHidden(false);
        }
      }

      lastY = currentY;
      ticking = false;
    };

    updateScrollState();

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      frameId = window.requestAnimationFrame(updateScrollState);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateScrollState);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const isTop = !isScrolled;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] transform-gpu will-change-[transform]",
        isTop
          ? "bg-transparent border-b border-transparent shadow-none backdrop-blur-none text-white"
          : "bg-white/80 backdrop-blur-md shadow-xs border-b border-slate-200/60 text-slate-900",
        isHidden ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-5">
        <div className="flex min-h-[64px] sm:min-h-[72px] items-center justify-between gap-2 sm:gap-5">
          <Link
            href="/"
            aria-label="SS40 Cards home"
            className="flex shrink-0 items-center gap-2 sm:gap-3 whitespace-nowrap no-underline"
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 34 34"
              fill="none"
              aria-hidden="true"
              className="shrink-0 sm:h-[34px] sm:w-[34px]"
            >
              <rect
                x="1"
                y="5"
                width="32"
                height="24"
                rx="5"
                fill={isTop ? "rgba(255,255,255,0.12)" : "#EFF6FF"}
                stroke={isTop ? "#FFFFFF" : "#2563EB"}
                strokeWidth="1.6"
              />
              <path
                d="M7 12h10M7 17h6"
                stroke={isTop ? "#FFFFFF" : "#2563EB"}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <rect
                x="21"
                y="16"
                width="3.2"
                height="3.2"
                fill={isTop ? "#FFFFFF" : "#0F172A"}
              />
              <rect
                x="25.6"
                y="16"
                width="3.2"
                height="3.2"
                fill={isTop ? "#FFFFFF" : "#0F172A"}
              />
              <rect
                x="21"
                y="20.6"
                width="3.2"
                height="3.2"
                fill={isTop ? "#FFFFFF" : "#0F172A"}
              />
              <rect
                x="25.6"
                y="20.6"
                width="3.2"
                height="3.2"
                fill={isTop ? "#FFF200" : "#2563EB"}
              />
            </svg>
            <span
              className={cn(
                "font-manrope text-[16px] sm:text-[18px] font-extrabold tracking-tight whitespace-nowrap transition-colors",
                isTop ? "text-white" : "text-slate-900"
              )}
            >
              SS40{" "}
              <span
                className={cn(
                  "font-serif-display text-[19px] sm:text-[22px] italic transition-colors",
                  isTop ? "text-[#FFF200]" : "text-blue-600"
                )}
              >
                Cards
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {[
              ["#top", "Home"],
              ["#features", "Features"],
              ["#how", "How It Works"],
              ["#about", "About"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className={cn(
                  "py-2 text-sm font-semibold transition-colors",
                  isTop
                    ? "text-white/90 hover:text-white"
                    : "text-slate-600 hover:text-blue-600"
                )}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            {!session?.user && (
              <Link
                href="/login"
                className={cn(
                  "hidden px-3.5 py-2 text-sm font-semibold transition-colors sm:inline-block",
                  isTop
                    ? "text-white/90 hover:text-white"
                    : "text-slate-600 hover:text-blue-600"
                )}
              >
                Sign In
              </Link>
            )}
            <GetStartedButton
              className={cn(
                "min-h-[38px] sm:min-h-[42px] whitespace-nowrap rounded-full px-3.5 sm:px-5 text-xs sm:text-sm font-bold shadow-sm transition-colors",
                isTop
                  ? "bg-white text-slate-900 hover:bg-blue-50"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              )}
              guestLabel="Create your card"
              authenticatedLabel="Create your card"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
