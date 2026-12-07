import Link from "next/link";

export function Footer() {
  return (
    <footer className="landing-layer z-[7] border-t border-slate-200 bg-[#F1F5F9] pb-10 pt-24 text-slate-900">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,1fr))]">
          <div className="flex max-w-[340px] flex-col gap-4">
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
                  fill="#FFFFFF"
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
              <span className="font-manrope text-[18px] font-extrabold">
                SS40{" "}
                <span className="font-serif-display text-[22px] italic text-blue-600">
                  Cards
                </span>
              </span>
            </Link>
            <p className="font-manrope text-[14.5px] leading-[1.6] text-slate-600">
              Print-ready visiting cards linked to a digital profile you can
              update any time.
            </p>
          </div>

          <div>
            <div className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-slate-500">
              Product
            </div>
            <a
              className="block py-1.5 text-[15px] text-slate-600 transition-colors hover:text-blue-600"
              href="#about"
            >
              About
            </a>
            <a
              className="block py-1.5 text-[15px] text-slate-600 transition-colors hover:text-blue-600"
              href="#features"
            >
              Features
            </a>
            <a
              className="block py-1.5 text-[15px] text-slate-600 transition-colors hover:text-blue-600"
              href="#how"
            >
              How It Works
            </a>
          </div>

          <div>
            <div className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-slate-500">
              Company
            </div>
            <Link
              className="block py-1.5 text-[15px] text-slate-600 transition-colors hover:text-blue-600"
              href="/privacy"
            >
              Privacy Policy
            </Link>
            <Link
              className="block py-1.5 text-[15px] text-slate-600 transition-colors hover:text-blue-600"
              href="/terms"
            >
              Terms and Conditions
            </Link>
            <Link
              className="block py-1.5 text-[15px] text-slate-600 transition-colors hover:text-blue-600"
              href="/login"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-3.5 border-t border-slate-200 pt-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold tracking-[0.2em] text-blue-600">
              SS40 NETWORK
            </span>
            <span className="text-[13px] text-slate-500">
              Professional networking tools
            </span>
          </div>
          <span className="text-[13px] text-slate-500">
            © 2026 SS40 NETWORK. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
