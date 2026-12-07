import {
  LayoutTemplate,
  FlipHorizontal2,
  QrCode,
  Eye,
  FileDown,
  Smartphone,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { GetStartedButton } from "@/components/marketing/get-started-button";

const FEATURES = [
  {
    title: "Professional Visiting Card Templates",
    desc: "Start from 71+ layouts made for print, with spacing and type already balanced.",
    Icon: LayoutTemplate,
  },
  {
    title: "Front and Back Customization",
    desc: "Design both sides of the card: details on the front, QR code on the back.",
    Icon: FlipHorizontal2,
  },
  {
    title: "Dynamic QR Code",
    desc: "The code points to your profile link, so it keeps working when your details change.",
    Icon: QrCode,
  },
  {
    title: "Live Preview",
    desc: "See every change on the card as you make it, before you download.",
    Icon: Eye,
  },
  {
    title: "Print-Ready PDF",
    desc: "Download a file with trim & bleed marks you can take straight to your printer.",
    Icon: FileDown,
  },
  {
    title: "Digital Profile",
    desc: "A mobile-friendly page with your details, links and contact options.",
    Icon: Smartphone,
  },
  {
    title: "Instant Profile Updates",
    desc: "Change a phone number or job title once and every printed card stays accurate.",
    Icon: RefreshCw,
  },
  {
    title: "Save Contact Functionality",
    desc: "People add you to their phone book with one tap after they scan.",
    Icon: UserCheck,
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="landing-layer landing-stick z-[3] bg-[#EFF6FF] py-8 text-slate-900 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
          <div className="flex max-w-[700px] flex-col gap-4">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
              Features
            </span>
            <h2 className="font-serif-display text-[clamp(36px,5vw,64px)] leading-[1.02] tracking-[-0.01em]">
              Everything a printed card needs, and a profile it can open.
            </h2>
          </div>

          <GetStartedButton
            className="min-h-[48px] rounded-full bg-slate-900 px-7 text-[15px] font-bold text-white hover:bg-blue-700"
            guestLabel="Get Started"
            authenticatedLabel="Go to Studio"
          />
        </div>

        <div className="grid grid-flow-col auto-cols-[78%] gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid-flow-row sm:auto-cols-auto sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
          {FEATURES.map(({ title, desc, Icon }) => (
            <div
              key={title}
              className="group flex snap-start flex-col gap-4 rounded-[18px] border border-blue-100 bg-white px-5 pb-6 pt-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-[0_22px_40px_-22px_rgba(37,99,235,0.20),0_18px_42px_-20px_rgba(255,196,107,0.40)] sm:px-6 sm:pb-7 sm:pt-7"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-blue-100 bg-blue-50 text-blue-600 transition-colors duration-300 group-hover:border-amber-300 group-hover:bg-amber-50 group-hover:text-amber-600">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <h3 className="font-manrope text-[18px] font-bold leading-snug tracking-tight text-slate-900">
                {title}
              </h3>
              <p className="line-clamp-3 font-manrope text-[14.5px] leading-[1.6] text-slate-600 sm:line-clamp-none">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
