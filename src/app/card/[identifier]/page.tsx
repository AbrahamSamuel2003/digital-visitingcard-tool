import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Mail,
  Globe,
  MapPin,
  MessageCircle,
  Download,
  Building2,
} from "lucide-react";
import { getPublishedPublicProfile } from "@/lib/public-profile";
import { getServerSession } from "@/lib/session";
import { Button } from "@/components/ui/button";

async function PublicProfileContent({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  const { identifier } = await params;
  const [result, session] = await Promise.all([
    getPublishedPublicProfile(identifier),
    getServerSession(),
  ]);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "unavailable") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f1ece1] px-4 text-center text-[#070b18]">
        <div className="max-w-sm space-y-3 rounded-2xl border border-[#ddd6c7] bg-white p-8 shadow-sm">
          <h1 className="text-lg font-bold">Profile Currently Unavailable</h1>
          <p className="text-sm text-[#454b60]">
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
  const isOwner = session?.user?.id === p.ownerId;
  const addressParts = [p.address, p.city, p.state, p.country].filter(Boolean);
  const socials = [
    { label: "LinkedIn", url: p.linkedin },
    { label: "Instagram", url: p.instagram },
    { label: "Facebook", url: p.facebook },
    { label: "X", url: p.twitterX },
  ].filter((s): s is { label: string; url: string } => Boolean(s.url));

  const cleanWhatsapp = p.whatsapp?.replace(/[^0-9]/g, "");

  return (
    <div
      className="flex min-h-dvh flex-col bg-[#f1ece1] text-[#070b18]"
      style={{ fontFamily: "Manrope, system-ui, sans-serif" }}
    >
      {/* Full-bleed Royal-to-Navy Banner */}
      <div
        className="relative w-full px-4 pt-5 pb-16 text-white sm:pt-7 sm:pb-20"
        style={{
          background: "linear-gradient(135deg, #1f45d8 0%, #101a45 100%)",
        }}
      >
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          {isOwner ? (
            <Link
              href={`/dashboard/cards/${p.cardId}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Card</span>
            </Link>
          ) : (
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffc46b]">
              SS40 Cards
            </span>
          )}

          {p.companyLogo && (
            <img
              src={p.companyLogo}
              alt={p.companyName ?? "Company"}
              className="h-8 max-w-[100px] rounded-lg bg-white/95 object-contain px-2 py-1 shadow-xs"
            />
          )}
        </div>
      </div>

      {/* Main Content directly on warm ivory canvas (no outer floating card box) */}
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-8">
        {/* Centered Overlapping Avatar + Identity */}
        <div className="-mt-12 flex flex-col items-center text-center sm:-mt-14">
          {p.profileImage ? (
            <img
              src={p.profileImage}
              alt={p.fullName}
              className="h-24 w-24 rounded-full border-4 border-[#f1ece1] bg-white object-cover shadow-md sm:h-28 sm:w-28"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#f1ece1] bg-[#101a45] text-2xl font-bold text-[#ffc46b] shadow-md sm:h-28 sm:w-28">
              {p.fullName.slice(0, 2).toUpperCase()}
            </div>
          )}

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#070b18]">
            {p.fullName}
          </h1>

          {p.designation && (
            <p className="mt-0.5 text-sm font-medium text-[#454b60]">
              {p.designation}
            </p>
          )}

          {(p.companyName || p.department) && (
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-xs font-medium text-[#070b18] ring-1 ring-[#ddd6c7]">
              <Building2 className="h-3.5 w-3.5 text-[#1f45d8]" />
              <span>
                {[p.companyName, p.department].filter(Boolean).join(" · ")}
              </span>
            </p>
          )}

          {p.bio && (
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#454b60]">
              {p.bio}
            </p>
          )}
        </div>

        {/* Contact Rows */}
        {(p.phone || cleanWhatsapp || p.email || p.website || p.companyUrl) && (
          <div className="mt-6 space-y-2.5">
            <h2 className="px-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#454b60]">
              Contact
            </h2>

            {p.phone && (
              <a
                href={`tel:${p.phone}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6c7] bg-white px-4 py-3 text-sm shadow-2xs transition-colors hover:bg-white/80"
              >
                <span className="flex shrink-0 items-center gap-3 font-semibold text-[#070b18]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1f45d8]/10 text-[#1f45d8]">
                    <Phone className="h-4 w-4" />
                  </span>
                  Call Now
                </span>
                <span className="min-w-0 truncate text-right font-mono text-xs text-[#454b60]">
                  {p.phone}
                </span>
              </a>
            )}

            {cleanWhatsapp && (
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6c7] bg-white px-4 py-3 text-sm shadow-2xs transition-colors hover:bg-white/80"
              >
                <span className="flex shrink-0 items-center gap-3 font-semibold text-[#070b18]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  WhatsApp
                </span>
                <span className="min-w-0 truncate text-right font-mono text-xs text-[#454b60]">
                  Message
                </span>
              </a>
            )}

            {p.email && (
              <a
                href={`mailto:${p.email}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6c7] bg-white px-4 py-3 text-sm shadow-2xs transition-colors hover:bg-white/80"
              >
                <span className="flex shrink-0 items-center gap-3 font-semibold text-[#070b18]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1f45d8]/10 text-[#1f45d8]">
                    <Mail className="h-4 w-4" />
                  </span>
                  Send Email
                </span>
                <span className="min-w-0 truncate text-right text-xs text-[#454b60]">
                  {p.email}
                </span>
              </a>
            )}

            {(p.website || p.companyUrl) && (
              <a
                href={p.website ?? p.companyUrl ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd6c7] bg-white px-4 py-3 text-sm shadow-2xs transition-colors hover:bg-white/80"
              >
                <span className="flex shrink-0 items-center gap-3 font-semibold text-[#070b18]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1f45d8]/10 text-[#1f45d8]">
                    <Globe className="h-4 w-4" />
                  </span>
                  Website
                </span>
                <span className="min-w-0 truncate text-right text-xs text-[#454b60]">
                  {(p.website ?? p.companyUrl ?? "").replace(/^https?:\/\//, "")}
                </span>
              </a>
            )}
          </div>
        )}

        {/* Social Profiles */}
        {socials.length > 0 && (
          <div className="mt-6 space-y-2.5">
            <h2 className="px-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#454b60]">
              Social Profiles
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-[#ddd6c7] bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#070b18] transition-colors hover:bg-white/80"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Address */}
        {addressParts.length > 0 && (
          <div className="mt-6 rounded-2xl border border-[#ddd6c7] bg-white p-4">
            <h2 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#454b60]">
              <MapPin className="h-3.5 w-3.5 text-[#1f45d8]" />
              Location
            </h2>
            <p className="mt-1 break-words text-xs leading-relaxed text-[#454b60]">
              {addressParts.join(", ")}
            </p>
          </div>
        )}

        {/* Compact Save Contact Pill at Bottom */}
        <div className="mt-8 flex justify-center">
          <a href={`/api/public/card/${p.publicId}/vcard`} download>
            <Button
              size="sm"
              className="h-10 rounded-full bg-[#1f45d8] px-6 text-xs font-bold text-white shadow-sm hover:bg-[#101a45]"
            >
              <Download className="h-3.5 w-3.5" />
              Save Contact
            </Button>
          </a>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="py-4 text-center">
        <Link
          href="/"
          className="font-mono text-[11px] text-[#454b60] hover:text-[#070b18]"
        >
          Powered by SS40 Cards
        </Link>
      </footer>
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
        <div className="flex min-h-dvh items-center justify-center bg-[#f1ece1] text-sm text-[#454b60]">
          Loading digital profile...
        </div>
      }
    >
      <PublicProfileContent params={params} />
    </Suspense>
  );
}
