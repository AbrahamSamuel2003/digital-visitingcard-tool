import { GetStartedButton } from "@/components/marketing/get-started-button";

export function FinalCta() {
  return (
    <section
      className="landing-layer landing-stick z-[6] overflow-x-clip text-slate-900"
      style={{
        background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
      }}
    >
      <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-5 px-5 py-14 sm:gap-7 sm:py-28 lg:py-32">
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-amber-600">
          Your card is next
        </span>
        <h2 className="font-serif-display max-w-[900px] text-[clamp(42px,6.4vw,92px)] leading-[0.98] tracking-[-0.015em] text-slate-900">
          Make the card people keep.
        </h2>
        <p className="font-manrope max-w-[520px] text-[18px] leading-[1.6] text-slate-600">
          Create your profile, pick a template, and download your print-ready
          card with its QR code.
        </p>
        <GetStartedButton
          size="lg"
          className="min-h-[56px] rounded-full bg-blue-600 px-9 text-base font-bold tracking-[0.08em] text-white shadow-md hover:-translate-y-0.5 hover:bg-blue-700"
          guestLabel="GET STARTED"
          authenticatedLabel="OPEN STUDIO"
        />
      </div>
    </section>
  );
}
