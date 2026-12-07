"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { GetStartedButton } from "@/components/marketing/get-started-button";
import { useSession } from "@/lib/auth-client";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-md">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="flex min-h-[72px] items-center justify-between gap-5">
          <Link
            href="/"
            aria-label="SS40 Cards home"
            className="flex items-center gap-3 text-slate-900 no-underline"
          >
            <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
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
            <span className="font-manrope text-[18px] font-extrabold tracking-tight">
              SS40{" "}
              <span className="font-serif-display text-[22px] italic text-blue-600">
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

          <div className="flex items-center gap-3">
            {!session?.user && (
              <Link
                href="/login"
                className="hidden px-3.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600 sm:inline-block"
              >
                Sign In
              </Link>
            )}
            <GetStartedButton
              className="min-h-[42px] rounded-full bg-blue-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
              guestLabel="Get Started"
              authenticatedLabel="Dashboard"
            />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 md:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="flex flex-col pb-5 pt-2 md:hidden">
            <a
              href="#top"
              onClick={() => setMenuOpen(false)}
              className="border-t border-slate-200 py-3.5 text-sm font-semibold text-slate-800"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={() => setMenuOpen(false)}
              className="border-t border-slate-200 py-3.5 text-sm font-semibold text-slate-800"
            >
              Features
            </a>
            <a
              href="#how"
              onClick={() => setMenuOpen(false)}
              className="border-t border-slate-200 py-3.5 text-sm font-semibold text-slate-800"
            >
              How It Works
            </a>
            <a
              href="#about"
              onClick={() => setMenuOpen(false)}
              className="border-t border-slate-200 py-3.5 text-sm font-semibold text-slate-800"
            >
              About
            </a>
            {!session?.user && (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="border-t border-slate-200 py-3.5 text-sm font-semibold text-blue-600"
              >
                Sign In
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
