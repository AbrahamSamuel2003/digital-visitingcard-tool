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
  Building2,
  ChevronRight,
} from "lucide-react";
import { getPublishedPublicProfile } from "@/lib/public-profile";
import { getServerSession } from "@/lib/session";
import {
  PublicProfileActions,
  PublicProfileHeaderShare,
} from "@/components/public/public-profile-controls";

function formatWhatsappNumber(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return digits;
}

function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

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
      <div
        className="flex min-h-dvh flex-col items-center justify-center bg-[#f1ece1] px-5 text-center text-[#070b18]"
        style={{ fontFamily: "Manrope, system-ui, sans-serif" }}
      >
        <div className="max-w-sm space-y-3 rounded-[22px] border border-[#e2dccd] bg-white p-8 shadow-xs">
          <h1 className="text-lg font-extrabold">
            Profile Currently Unavailable
          </h1>
          <p className="text-sm text-[#454b60]">
            This visiting card has been unpublished or archived by its owner.
          </p>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-full bg-[#1f45d8] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#1736a8]"
          >
            SS40 Card Studio
          </Link>
        </div>
      </div>
    );
  }

  const p = result.data;
  const isOwner = session?.user?.id === p.ownerId;
  const addressParts = [p.address, p.city, p.state, p.country].filter(Boolean);
  const fullAddress = addressParts.join(", ");

  const cleanWhatsapp = p.whatsapp ? formatWhatsappNumber(p.whatsapp) : null;
  const hasSecondaryCompanyUrl =
    Boolean(p.companyUrl) &&
    cleanDisplayUrl(p.companyUrl!) !== cleanDisplayUrl(p.website ?? "");

  const socials = [
    { label: "LinkedIn", url: p.linkedin, icon: "linkedin" as const },
    { label: "Instagram", url: p.instagram, icon: "instagram" as const },
    { label: "Facebook", url: p.facebook, icon: "facebook" as const },
    { label: "X", url: p.twitterX, icon: "x" as const },
  ].filter(
    (s): s is {
      label: string;
      url: string;
      icon: "linkedin" | "instagram" | "facebook" | "x";
    } => Boolean(s.url)
  );

  const hasContactRows = Boolean(
    p.phone || cleanWhatsapp || p.email || p.website || hasSecondaryCompanyUrl
  );

  return (
    <div
      className="min-h-dvh bg-[#f1ece1] pb-[calc(96px+env(safe-area-inset-bottom))] text-[#454b60] md:pb-14"
      style={{ fontFamily: "Manrope, system-ui, sans-serif" }}
    >
      {/* Royal Blue Header */}
      <header className="h-[196px] bg-[#1f45d8] px-5 pt-[calc(16px+env(safe-area-inset-top))] md:h-[220px]">
        <div className="mx-auto flex max-w-[520px] items-center justify-between gap-3">
          {isOwner ? (
            <Link
              href={`/dashboard/cards/${p.cardId}`}
              className="inline-flex h-[42px] items-center gap-2 rounded-full border border-white/35 bg-white/15 px-4 text-sm font-bold text-white transition-colors hover:bg-white/25"
            >
              <ArrowLeft className="h-[18px] w-[18px]" />
              <span>Back to Card</span>
            </Link>
          ) : (
            <span className="inline-flex h-[42px] items-center rounded-full border border-white/25 bg-white/10 px-4 text-xs font-extrabold uppercase tracking-[0.18em] text-[#ffc46b]">
              SS40 Cards
            </span>
          )}

          <div className="flex items-center gap-2">
            {p.companyLogo && (
              <img
                src={p.companyLogo}
                alt={p.companyName ?? "Company"}
                className="h-[42px] max-w-[96px] rounded-full border border-white/30 bg-white/95 object-contain px-3 py-1.5"
              />
            )}
            <PublicProfileHeaderShare
              fullName={p.fullName}
              role={p.designation}
            />
          </div>
        </div>
      </header>

      {/* Overlapping Identity Block (relative z-10 prevents banner clipping) */}
      <section className="relative z-10 mx-auto -mt-[62px] max-w-[520px] px-5 text-center md:-mt-[70px]">
        <div className="mx-auto grid h-[124px] w-[124px] place-items-center overflow-hidden rounded-full border-[7px] border-[#f1ece1] bg-[#101a45] text-[44px] font-extrabold tracking-[0.02em] text-[#ffc46b]">
          {p.profileImage ? (
            <img
              src={p.profileImage}
              alt={p.fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{getInitials(p.fullName)}</span>
          )}
        </div>

        <h1 className="mt-4 text-[clamp(26px,7.4vw,32px)] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#070b18]">
          {p.fullName}
        </h1>

        {p.designation && (
          <p className="mt-1.5 text-[13px] font-extrabold uppercase tracking-[0.2em] text-[#1f45d8]">
            {p.designation}
          </p>
        )}

        {(p.companyName || p.department) && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#e2dccd] bg-white px-3.5 py-1.5 text-[13.5px] font-bold text-[#101a45]">
            <Building2 className="h-[17px] w-[17px] text-[#1f45d8]" />
            <span>
              {[p.companyName, p.department].filter(Boolean).join(" · ")}
            </span>
          </div>
        )}

        {p.bio && (
          <p className="mx-auto mt-3 max-w-[440px] text-sm leading-relaxed text-[#454b60]">
            {p.bio}
          </p>
        )}
      </section>

      {/* Main Content */}
      <main className="mx-auto mt-[22px] max-w-[520px] px-5">
        <PublicProfileActions
          publicId={p.publicId}
          fullName={p.fullName}
          role={p.designation}
        />

        {/* Contact Rows */}
        {hasContactRows && (
          <div>
            <div className="mt-[34px] mb-3 flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#101a45]">
              <span className="h-[3px] w-[22px] rounded-full bg-[#ffc46b]" />
              <h2>Contact</h2>
            </div>

            <div className="grid gap-2.5">
              {p.phone && (
                <a
                  href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-3.5 rounded-[20px] border border-[#e2dccd] bg-white px-4 py-3.5 transition-all hover:border-[#1f45d8] active:scale-[0.99]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#e8edfd] text-[#1f45d8]">
                    <Phone className="h-[23px] w-[23px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[15.5px] font-extrabold leading-tight text-[#070b18]">
                      Call Now
                    </b>
                    <span className="block truncate text-[13.5px] text-[#454b60]">
                      {p.phone}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#9aa0b5]" />
                </a>
              )}

              {cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-[20px] border border-[#e2dccd] bg-white px-4 py-3.5 transition-all hover:border-[#1f45d8] active:scale-[0.99]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#e1f3ea] text-[#12805a]">
                    <MessageCircle className="h-[23px] w-[23px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[15.5px] font-extrabold leading-tight text-[#070b18]">
                      WhatsApp
                    </b>
                    <span className="block truncate text-[13.5px] text-[#454b60]">
                      Send a message
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#9aa0b5]" />
                </a>
              )}

              {p.email && (
                <a
                  href={`mailto:${p.email}`}
                  className="flex items-center gap-3.5 rounded-[20px] border border-[#e2dccd] bg-white px-4 py-3.5 transition-all hover:border-[#1f45d8] active:scale-[0.99]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#e8edfd] text-[#1f45d8]">
                    <Mail className="h-[23px] w-[23px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[15.5px] font-extrabold leading-tight text-[#070b18]">
                      Send Email
                    </b>
                    <span className="block truncate text-[13.5px] text-[#454b60]">
                      {p.email}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#9aa0b5]" />
                </a>
              )}

              {p.website && (
                <a
                  href={p.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-[20px] border border-[#e2dccd] bg-white px-4 py-3.5 transition-all hover:border-[#1f45d8] active:scale-[0.99]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#e8edfd] text-[#1f45d8]">
                    <Globe className="h-[23px] w-[23px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[15.5px] font-extrabold leading-tight text-[#070b18]">
                      Website
                    </b>
                    <span className="block truncate text-[13.5px] text-[#454b60]">
                      {cleanDisplayUrl(p.website)}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#9aa0b5]" />
                </a>
              )}

              {hasSecondaryCompanyUrl && p.companyUrl && (
                <a
                  href={p.companyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-[20px] border border-[#e2dccd] bg-white px-4 py-3.5 transition-all hover:border-[#1f45d8] active:scale-[0.99]"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#e8edfd] text-[#1f45d8]">
                    <Building2 className="h-[23px] w-[23px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[15.5px] font-extrabold leading-tight text-[#070b18]">
                      Company Website
                    </b>
                    <span className="block truncate text-[13.5px] text-[#454b60]">
                      {cleanDisplayUrl(p.companyUrl)}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#9aa0b5]" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Social Profiles */}
        {socials.length > 0 && (
          <div>
            <div className="mt-[34px] mb-3 flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#101a45]">
              <span className="h-[3px] w-[22px] rounded-full bg-[#ffc46b]" />
              <h2>Social profiles</h2>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-[#e2dccd] bg-white px-5 pl-4 text-[14.5px] font-extrabold text-[#101a45] transition-colors hover:border-[#1f45d8] hover:bg-[#1f45d8] hover:text-white"
                >
                  {s.icon === "linkedin" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5 text-[#1f45d8] transition-colors group-hover:text-white"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="4" />
                      <path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3" />
                    </svg>
                  )}
                  {s.icon === "instagram" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5 text-[#1f45d8] transition-colors group-hover:text-white"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <path d="M17.5 6.5v.01" />
                    </svg>
                  )}
                  {s.icon === "facebook" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5 text-[#1f45d8] transition-colors group-hover:text-white"
                      aria-hidden="true"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="4" />
                      <path d="M15 8h-2a2 2 0 0 0-2 2v11M9 13h6" />
                    </svg>
                  )}
                  {s.icon === "x" && (
                    <Globe className="h-5 w-5 text-[#1f45d8] transition-colors group-hover:text-white" />
                  )}
                  <span>{s.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Location */}
        {fullAddress && (
          <div>
            <div className="mt-[34px] mb-3 flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#101a45]">
              <span className="h-[3px] w-[22px] rounded-full bg-[#ffc46b]" />
              <h2>Location</h2>
            </div>

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 rounded-[20px] border border-[#e2dccd] bg-white px-4 py-3.5 transition-all hover:border-[#1f45d8] active:scale-[0.99]"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] bg-[#e8edfd] text-[#1f45d8]">
                <MapPin className="h-[23px] w-[23px]" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block text-[15.5px] font-extrabold leading-tight text-[#070b18]">
                  Address
                </b>
                <span className="block break-words text-[13.5px] leading-snug text-[#454b60]">
                  {fullAddress}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#9aa0b5]" />
            </a>
          </div>
        )}

        {/* Bottom Promo Card */}
        <div className="mt-[34px] flex flex-wrap items-center justify-between gap-4 rounded-[26px] bg-[#101a45] p-6 text-white">
          <div>
            <b className="block text-lg font-extrabold leading-tight">
              Want a card like this?
            </b>
            <span className="text-[13.5px] opacity-80">
              Design yours in minutes with SS40 Cards.
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex h-[46px] items-center rounded-full bg-[#ffc46b] px-[22px] text-[14.5px] font-extrabold text-[#070b18] transition-colors hover:bg-white"
          >
            Create yours
          </Link>
        </div>

        <p className="mt-[22px] text-center text-[12.5px] font-semibold text-[#7b8197]">
          Digital card by SS40 Cards
        </p>
      </main>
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
