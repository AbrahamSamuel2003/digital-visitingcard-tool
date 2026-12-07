import Link from "next/link";
import { QrCode, Smartphone, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GetStartedButton } from "@/components/marketing/get-started-button";

export function Hero() {

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-border bg-card"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Editorial Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
              <span>SS40 NETWORK</span>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">Print-Ready &amp; Dynamic QR</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:leading-[1.1]">
              Design Once. Print Once.{" "}
              <span className="text-brand-accent">Update Anytime.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Create print-ready front and back visiting cards linked to a
              permanent QR code. When your phone number, role, or company
              changes, update your digital profile once—every printed card stays
              accurate.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <GetStartedButton
                size="lg"
                className="w-full sm:w-auto"
                authenticatedLabel="Open Dashboard"
                guestLabel="Get Started"
              />
              <Link href="#how-it-works">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Explore How It Works
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs">
              <div>
                <p className="font-mono font-semibold text-foreground">
                  89 × 51 mm
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  Configurable PDF bleed
                </p>
              </div>
              <div>
                <p className="font-mono font-semibold text-foreground">
                  Permanent QR
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  Never expires or breaks
                </p>
              </div>
              <div>
                <p className="font-mono font-semibold text-foreground">
                  .VCF Export
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  One-tap save contact
                </p>
              </div>
            </div>
          </div>

          {/* Right: Physical Card -> QR -> Digital Profile Visual */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-border bg-background p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <CreditCard className="h-3.5 w-3.5" />
                  Physical Card (89 × 51 mm)
                </span>
                <span className="font-mono">FRONT &amp; BACK</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Physical Front */}
                <div className="aspect-[89/51] rounded-lg border border-border bg-primary p-4 text-primary-foreground shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-widest opacity-75">
                      SS40 NETWORK
                    </span>
                    <span className="h-4 w-4 rounded-sm bg-brand-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-tight">
                      Abraham Samuel
                    </p>
                    <p className="text-[11px] opacity-80">
                      Senior Full Stack Developer
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/15 pt-2 text-[10px] opacity-80">
                    <span>+91 98765 43210</span>
                    <span>ss40network.com</span>
                  </div>
                </div>

                {/* Physical Back with QR */}
                <div className="aspect-[89/51] rounded-lg border border-border bg-card p-4 text-card-foreground shadow-sm flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      SS40 NETWORK
                    </p>
                    <p className="text-xs font-semibold text-foreground">
                      Scan to Connect
                    </p>
                    <p className="font-mono text-[9px] text-muted-foreground">
                      /card/a8k9m2x
                    </p>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-border bg-background p-1.5">
                    <QrCode className="h-full w-full text-foreground" />
                  </div>
                </div>
              </div>

              {/* Digital Profile Strip */}
              <div className="mt-4 rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-xs font-bold text-foreground">
                      AS
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Abraham Samuel
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Live Digital Profile · Always up to date
                      </p>
                    </div>
                  </div>
                  <div className="hidden items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground sm:flex">
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>Save Contact (.vcf)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

