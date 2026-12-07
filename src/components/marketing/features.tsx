import {
  LayoutTemplate,
  FlipHorizontal2,
  QrCode,
  Eye,
  FileDown,
  Smartphone,
  RefreshCw,
  UserPlus,
} from "lucide-react";

const FEATURES = [
  {
    icon: LayoutTemplate,
    title: "Professional Visiting Card Templates",
    description:
      "Start from curated layouts across Corporate, Minimal, Creative, Luxury, Technology, and Personal Branding.",
  },
  {
    icon: FlipHorizontal2,
    title: "Front and Back Customization",
    description:
      "Design both sides independently—fonts, colors, alignment, logos, and element placement stay in sync.",
  },
  {
    icon: QrCode,
    title: "Dynamic QR Code",
    description:
      "Every card receives a permanent URL-based QR code with high contrast and clean quiet zones for reliable scanning.",
  },
  {
    icon: Eye,
    title: "Live Preview",
    description:
      "See typography, spacing, and color edits reflected immediately at true visiting card proportions.",
  },
  {
    icon: FileDown,
    title: "Print-Ready PDF",
    description:
      "Export high-resolution front and back PDFs with configurable millimeter dimensions, bleed, and safe margins.",
  },
  {
    icon: Smartphone,
    title: "Digital Profile",
    description:
      "A mobile-first public webpage with one-tap Call, Email, WhatsApp, website, and enabled social links.",
  },
  {
    icon: RefreshCw,
    title: "Instant Profile Updates",
    description:
      "Change your phone number, designation, or company anytime—already-printed QR codes show the latest data.",
  },
  {
    icon: UserPlus,
    title: "Save Contact Functionality",
    description:
      "Visitors can download a valid .vcf contact file in one tap directly from your digital profile.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-border bg-card py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-accent">
            Capabilities
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Built for Print Precision and Live Identity
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Every tool required to design physical cards and maintain an
            accurate digital presence.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl border border-border bg-background p-5 transition-colors hover:border-foreground/25"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

