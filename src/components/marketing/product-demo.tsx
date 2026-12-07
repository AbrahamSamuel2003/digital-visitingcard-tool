"use client";

import { useState } from "react";
import { Phone, Mail, Globe, Download, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductDemo() {
  const [side, setSide] = useState<"front" | "back">("front");
  const [version, setVersion] = useState<"initial" | "updated">("initial");

  const profile =
    version === "initial"
      ? {
          name: "Abraham Samuel",
          designation: "Full Stack Developer",
          company: "SS40 NETWORK",
          phone: "+91 98765 43210",
          email: "abraham@ss40network.com",
          note: "Printed on 500 cards (Month 1)",
        }
      : {
          name: "Abraham Samuel",
          designation: "Senior Full Stack Developer",
          company: "SS40 NETWORK",
          phone: "+91 98765 43211",
          email: "abraham@ss40network.com",
          note: "Updated in dashboard (Month 3) — zero reprints needed",
        };

  return (
    <section
      id="demo"
      className="border-b border-border bg-background py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-accent">
              Interactive Demonstration
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Same Printed QR. Always Latest Details.
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Switch between Month 1 and Month 3 below to see how your digital
              profile updates while your physical QR code stays unchanged.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setVersion("initial")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                version === "initial"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Month 1 (Printed)
            </button>
            <button
              type="button"
              onClick={() => setVersion("updated")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                version === "updated"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Month 3 (Updated)
            </button>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Physical Card Preview */}
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Physical Visiting Card
                </h3>
                <p className="text-xs text-muted-foreground">
                  Standard 89 × 51 mm print layout
                </p>
              </div>
              <div className="inline-flex rounded-md border border-border bg-background p-0.5">
                <button
                  type="button"
                  onClick={() => setSide("front")}
                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    side === "front"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setSide("back")}
                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    side === "back"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  Back (QR)
                </button>
              </div>
            </div>

            {side === "front" ? (
              <div className="mx-auto aspect-[89/51] max-w-md rounded-xl border border-border bg-primary p-6 text-primary-foreground shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-widest opacity-80">
                    SS40 NETWORK
                  </span>
                  <span className="font-mono text-[10px] opacity-60">
                    PRINTED CARD
                  </span>
                </div>
                <div>
                  <p className="text-xl font-bold">{profile.name}</p>
                  <p className="mt-0.5 text-xs opacity-85">
                    Full Stack Developer
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs opacity-80">
                  <span>+91 98765 43210</span>
                  <span>{profile.email}</span>
                </div>
              </div>
            ) : (
              <div className="mx-auto aspect-[89/51] max-w-md rounded-xl border border-border bg-background p-6 text-foreground shadow-sm flex items-center justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    SS40 NETWORK
                  </p>
                  <p className="text-base font-bold">Scan for Live Profile</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    https://ss40.app/card/abraham
                  </p>
                </div>
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-border bg-card p-2">
                  <QrCode className="h-full w-full text-foreground" />
                </div>
              </div>
            )}

            <p className="mt-4 text-center font-mono text-xs text-muted-foreground">
              {profile.note}
            </p>
          </div>

          {/* Smartphone Digital Profile */}
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Scanned Digital Profile
              </h3>
              <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-accent">
                LIVE DATA
              </span>
            </div>

            <div className="mx-auto max-w-xs rounded-2xl border border-border bg-background p-5">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
                  AS
                </div>
                <h4 className="mt-3 text-base font-bold text-foreground">
                  {profile.name}
                </h4>
                <p className="text-xs font-medium text-brand-accent">
                  {profile.designation}
                </p>
                <p className="text-xs text-muted-foreground">
                  {profile.company}
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {profile.phone}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </span>
                  <span className="truncate font-medium text-foreground">
                    {profile.email}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="h-3.5 w-3.5" />
                    Website
                  </span>
                  <span className="font-medium text-foreground">
                    ss40network.com
                  </span>
                </div>
              </div>

              <Button variant="default" size="sm" className="mt-4 w-full">
                <Download className="h-3.5 w-3.5" />
                Save Contact (.vcf)
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

