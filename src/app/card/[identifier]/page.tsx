import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Phone,
  Mail,
  Globe,
  MapPin,
  MessageCircle,
  Download,
  Building2,
} from "lucide-react";
import { getPublishedPublicProfile } from "@/lib/public-profile";
import { Button } from "@/components/ui/button";

async function PublicProfileContent({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  const { identifier } = await params;
  const result = await getPublishedPublicProfile(identifier);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "unavailable") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <div className="max-w-sm space-y-3 rounded-2xl border border-border bg-card p-8 shadow-sm">
          <h1 className="text-lg font-bold text-foreground">
            Profile Currently Unavailable
          </h1>
          <p className="text-sm text-muted-foreground">
            This visiting card has been unpublished or archived by its owner.
          </p>
          <Link href="/" className="inline-block pt-2">
            <Button variant="outline" size="sm">
              SS40 Card Studio
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const p = result.data;
  const addressParts = [p.address, p.city, p.state, p.country].filter(Boolean);
  const socials = [
    { label: "LinkedIn", url: p.linkedin },
    { label: "Instagram", url: p.instagram },
    { label: "Facebook", url: p.facebook },
    { label: "X", url: p.twitterX },
  ].filter((s): s is { label: string; url: string } => Boolean(s.url));

  const cleanWhatsapp = p.whatsapp?.replace(/[^0-9]/g, "");

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {/* Top Banner */}
        <div className="bg-primary px-6 pt-8 pb-10 text-primary-foreground">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-widest opacity-75">
              Digital Identity
            </span>
            {p.companyLogo && (
              <img
                src={p.companyLogo}
                alt={p.companyName ?? "Company"}
                className="h-8 max-w-[96px] rounded bg-white/95 object-contain p-1"
              />
            )}
          </div>

          <div className="mt-5 flex items-center gap-4">
            {p.profileImage ? (
              <img
                src={p.profileImage}
                alt={p.fullName}
                className="h-16 w-16 rounded-full border-2 border-white/30 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/10 text-lg font-bold">
                {p.fullName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold leading-tight">{p.fullName}</h1>
              {p.designation && (
                <p className="mt-0.5 text-sm opacity-90">{p.designation}</p>
              )}
              {(p.companyName || p.department) && (
                <p className="mt-0.5 flex items-center gap-1 text-xs opacity-75">
                  <Building2 className="h-3 w-3" />
                  {[p.companyName, p.department].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {p.bio && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {p.bio}
            </p>
          )}

          {/* Save Contact Primary Action */}
          <a
            href={`/api/public/card/${p.publicId}/vcard`}
            download
            className="block"
          >
            <Button size="lg" className="w-full">
              <Download className="h-4 w-4" />
              Save Contact (.vcf)
            </Button>
          </a>

          {/* One-Tap Contact Actions */}
          <div className="space-y-2.5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Contact
            </h2>

            {p.phone && (
              <a
                href={`tel:${p.phone}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm transition-colors hover:bg-secondary"
              >
                <span className="flex shrink-0 items-center gap-3 font-medium text-foreground">
                  <Phone className="h-4 w-4 text-brand-accent" />
                  Call Now
                </span>
                <span className="min-w-0 truncate text-right font-mono text-xs text-muted-foreground">
                  {p.phone}
                </span>
              </a>
            )}

            {cleanWhatsapp && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm transition-colors hover:bg-secondary"
              >
                <span className="flex shrink-0 items-center gap-3 font-medium text-foreground">
                  <MessageCircle className="h-4 w-4 text-accent" />
                  WhatsApp
                </span>
                <span className="min-w-0 truncate text-right font-mono text-xs text-muted-foreground">
                  Message
                </span>
              </a>
            )}

            {p.email && (
              <a
                href={`mailto:${p.email}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm transition-colors hover:bg-secondary"
              >
                <span className="flex shrink-0 items-center gap-3 font-medium text-foreground">
                  <Mail className="h-4 w-4 text-brand-accent" />
                  Send Email
                </span>
                <span className="min-w-0 truncate text-right text-xs text-muted-foreground">
                  {p.email}
                </span>
              </a>
            )}

            {(p.website || p.companyUrl) && (
              <a
                href={p.website ?? p.companyUrl ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm transition-colors hover:bg-secondary"
              >
                <span className="flex shrink-0 items-center gap-3 font-medium text-foreground">
                  <Globe className="h-4 w-4 text-brand-accent" />
                  Website
                </span>
                <span className="min-w-0 truncate text-right text-xs text-muted-foreground">
                  {(p.website ?? p.companyUrl ?? "").replace(/^https?:\/\//, "")}
                </span>
              </a>
            )}
          </div>

          {/* Social Profiles */}
          {socials.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Social Profiles
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-border bg-background px-3 py-2.5 text-center text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Address */}
          {addressParts.length > 0 && (
            <div className="space-y-1.5 border-t border-border pt-4">
              <h2 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                Location
              </h2>
              <p className="break-words text-xs leading-relaxed text-muted-foreground">
                {addressParts.join(", ")}
              </p>
            </div>
          )}
        </div>

        {/* SS40 Footer Branding */}
        <div className="border-t border-border bg-background px-6 py-3 text-center">
          <Link
            href="/"
            className="font-mono text-[11px] text-muted-foreground hover:text-foreground"
          >
            Powered by SS40 NETWORK · Card Studio
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PublicDigitalCardPage({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading digital profile...
        </div>
      }
    >
      <PublicProfileContent params={params} />
    </Suspense>
  );
}

