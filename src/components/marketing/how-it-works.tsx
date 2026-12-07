import { UserPlus, LayoutTemplate, QrCode, Share2 } from "lucide-react";

const STEPS = [
  {
    n: "01",
    title: "Create Your Profile",
    desc: "Enter your personal and professional information.",
    Icon: UserPlus,
  },
  {
    n: "02",
    title: "Design Your Card",
    desc: "Select a template and customize your visiting card.",
    Icon: LayoutTemplate,
  },
  {
    n: "03",
    title: "Generate QR Code",
    desc: "Automatically generate a QR code linked to your digital profile.",
    Icon: QrCode,
  },
  {
    n: "04",
    title: "Share & Connect",
    desc: "Download your card, print it, and let people scan it.",
    Icon: Share2,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how"
      className="landing-layer landing-stick z-[2] bg-white py-28 text-slate-900 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="mb-14 flex max-w-[760px] flex-col gap-4">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
            How It Works
          </span>
          <h2 className="font-serif-display text-[clamp(36px,5vw,64px)] leading-[1.02] tracking-[-0.01em]">
            From your details to a scannable card in four steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ n, title, desc, Icon }) => (
            <div
              key={n}
              className="flex flex-col gap-3.5 border-t border-slate-200 pt-6"
            >
              <div className="flex items-start justify-between">
                <div className="font-serif-display text-[68px] leading-[0.9] text-blue-600">
                  {n}
                </div>
                <Icon className="h-7 w-7 text-slate-800" strokeWidth={1.6} />
              </div>
              <h3 className="font-manrope text-[20px] font-bold tracking-tight text-slate-900">
                {title}
              </h3>
              <p className="font-manrope text-[15px] leading-[1.6] text-slate-600">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
