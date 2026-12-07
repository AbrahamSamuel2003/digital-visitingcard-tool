import Link from "next/link";

export function Footer() {
  return (
    <footer className="landing-layer z-[7] border-t border-white/10 bg-[#101A45] pb-10 pt-24 text-[#F1ECE1]">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="grid grid-cols-1 gap-10 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-[minmax(0,1.5fr)_repeat(2,minmax(0,1fr))]">
          <div className="mx-auto flex w-full max-w-[340px] flex-col items-center gap-4 sm:mx-0 sm:items-start">
            <Link
              href="/"
              aria-label="SS40 Cards home"
              className="flex items-center gap-3 text-[#F1ECE1] no-underline"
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
                <span className="font-serif-display text-[22px] italic text-[#8FB4FF]">
                  Cards
                </span>
              </span>
            </Link>
            <p className="font-manrope text-[14.5px] leading-[1.6] text-white/60">
              Print-ready visiting cards linked to a digital profile you can
              update any time.
            </p>
          </div>

          <div>
            <div className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-white/40">
              Product
            </div>
            <a
              className="block py-1.5 text-[15px] text-white/60 transition-colors hover:text-[#FFC46B]"
              href="#about"
            >
              About
            </a>
            <a
              className="block py-1.5 text-[15px] text-white/60 transition-colors hover:text-[#FFC46B]"
              href="#features"
            >
              Features
            </a>
            <a
              className="block py-1.5 text-[15px] text-white/60 transition-colors hover:text-[#FFC46B]"
              href="#how"
            >
              How It Works
            </a>
          </div>

          <div>
            <div className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-white/40">
              Company
            </div>
            <Link
              className="block py-1.5 text-[15px] text-white/60 transition-colors hover:text-[#FFC46B]"
              href="/privacy"
            >
              Privacy Policy
            </Link>
            <Link
              className="block py-1.5 text-[15px] text-white/60 transition-colors hover:text-[#FFC46B]"
              href="/terms"
            >
              Terms and Conditions
            </Link>
            <Link
              className="block py-1.5 text-[15px] text-white/60 transition-colors hover:text-[#FFC46B]"
              href="/login"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-center gap-3 border-t border-white/10 pt-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-3">
            <span className="text-sm font-extrabold tracking-[0.2em] text-[#8FB4FF]">
              SS40 NETWORK
            </span>
            <span className="text-[13px] text-white/40">
              Professional networking tools
            </span>
          </div>
          <span className="text-[13px] text-white/40">
            © 2026 SS40 NETWORK. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
