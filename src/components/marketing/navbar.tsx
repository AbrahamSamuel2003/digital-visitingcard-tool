"use client";

import Link from "next/link";
import { GetStartedButton } from "@/components/marketing/get-started-button";
import { useSession } from "@/lib/auth-client";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-md">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-5">
        <div className="flex min-h-[64px] sm:min-h-[72px] items-center justify-between gap-2 sm:gap-5">
          <Link
            href="/"
            aria-label="SS40 Cards home"
            className="flex shrink-0 items-center gap-2 sm:gap-3 whitespace-nowrap text-slate-900 no-underline"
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
                fill="#EFF6FF"
                stroke="#2563EB"
                strokeWidth="1.6"
              />
              <path
                d="M7 12h10M7 17h6"
                stroke="#2563EB"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <rect x="21" y="16" width="3.2" height="3.2" fill="#0F172A" />
              <rect x="25.6" y="16" width="3.2" height="3.2" fill="#0F172A" />
              <rect x="21" y="20.6" width="3.2" height="3.2" fill="#0F172A" />
              <rect x="25.6" y="20.6" width="3.2" height="3.2" fill="#2563EB" />
            </svg>
            <span className="font-manrope text-[16px] sm:text-[18px] font-extrabold tracking-tight whitespace-nowrap">
              SS40{" "}
              <span className="font-serif-display text-[19px] sm:text-[22px] italic text-blue-600">
                Cards
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            <a
              href="#top"
              className="py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              Home
            </a>
            <a
              href="#features"
              className="py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              Features
            </a>
            <a
              href="#how"
              className="py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              How It Works
            </a>
            <a
              href="#about"
              className="py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              About
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            {!session?.user && (
              <Link
                href="/login"
                className="hidden px-3.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600 sm:inline-block"
              >
                Sign In
              </Link>
            )}
            <GetStartedButton
              className="min-h-[38px] sm:min-h-[42px] whitespace-nowrap rounded-full bg-blue-600 px-3.5 sm:px-5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-blue-700"
              guestLabel="Create your card"
              authenticatedLabel="Create your card"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
