import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">
                S40
              </div>
              <span className="text-sm font-bold text-foreground">
                SS40 Card Studio
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              A QR-based digital identity platform by SS40 NETWORK. Design
              print-ready visiting cards connected to a live, updatable
              professional profile.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Product
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/#about" className="hover:text-foreground">
                  About
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-foreground">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-foreground">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#demo" className="hover:text-foreground">
                  Live Demo
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Legal &amp; Contact
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@ss40network.com"
                  className="hover:text-foreground"
                >
                  support@ss40network.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© 2026 SS40 NETWORK. All rights reserved.</p>
          <p className="font-mono text-[11px]">
            Design Once. Print Once. Update Anytime.
          </p>
        </div>
      </div>
    </footer>
  );
}

