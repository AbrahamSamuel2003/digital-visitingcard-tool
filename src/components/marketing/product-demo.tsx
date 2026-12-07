import {
  PhoneCameraScanner,
  PhoneDigitalProfile,
  SampleCardStatic,
} from "@/components/marketing/landing-card";

export function ProductDemo() {
  return (
    <section
      id="demo"
      className="landing-layer z-[4] bg-[#F8FAFC] py-28 text-slate-900 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="mb-14 flex max-w-[760px] flex-col gap-4">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
            Product demonstration
          </span>
          <h2 className="font-serif-display text-[clamp(36px,5vw,64px)] leading-[1.02] tracking-[-0.01em]">
            One card, from the desk to the phone.
          </h2>
          <p className="font-manrope max-w-[560px] text-[17px] leading-[1.6] text-slate-600">
            Sample card for a professional profile. The QR code on the back opens
            the digital profile in any phone camera.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[460px] py-2">
                <SampleCardStatic side="front" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                Physical card · Front
              </span>
              <p className="font-manrope text-[15px] leading-[1.55] text-slate-600">
                Name, role and contact details on a clean blue-framed layout,
                ready for print.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[460px] py-2">
                <SampleCardStatic side="back" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                Physical card · Back
              </span>
              <p className="font-manrope text-[15px] leading-[1.55] text-slate-600">
                The QR code is generated from your profile link, so it always
                points to the right page.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[240px]">
                <PhoneCameraScanner />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                QR code scanning
              </span>
              <p className="font-manrope text-[15px] leading-[1.55] text-slate-600">
                Anyone can point a phone camera at the card. No app to install.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[240px]">
                <PhoneDigitalProfile name="Your Name" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                Digital profile on a smartphone
              </span>
              <p className="font-manrope text-[15px] leading-[1.55] text-slate-600">
                The full profile opens instantly, with one tap to save the
                contact.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
