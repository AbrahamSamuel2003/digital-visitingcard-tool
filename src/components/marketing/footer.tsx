import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#070B18] px-[7vw] pb-[4vh] pt-[8vh] text-[#C6CBE0]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-9 leading-[2] md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <strong className="block text-base font-bold text-white">
            SS40 Cards
          </strong>
          <p className="mt-1 max-w-[340px] text-sm leading-relaxed text-[#C6CBE0]">
            Print-ready visiting cards linked to a digital profile you can
            update any time.
          </p>
        </div>

        <div>
          <strong className="block text-sm font-bold text-white">Product</strong>
          <a
            href="#about"
            className="block text-sm transition-colors hover:text-white"
          >
            About
          </a>
          <a
            href="#features"
            className="block text-sm transition-colors hover:text-white"
          >
            Features
          </a>
          <a
            href="#how"
            className="block text-sm transition-colors hover:text-white"
          >
            How It Works
          </a>
        </div>

        <div>
          <strong className="block text-sm font-bold text-white">Company</strong>
          <Link
            href="/privacy"
            className="block text-sm transition-colors hover:text-white"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="block text-sm transition-colors hover:text-white"
          >
            Terms and Conditions
          </Link>
          <Link
            href="/login"
            className="block text-sm transition-colors hover:text-white"
          >
            Sign In
          </Link>
        </div>

        <small className="col-span-full border-t border-white/15 pt-6 text-xs text-[#C6CBE0]/80">
          SS40 NETWORK · Professional networking tools · © 2026 SS40 NETWORK.
          All rights reserved.
        </small>
      </div>
    </footer>
  );
}
