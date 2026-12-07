import {
  PhoneCameraScanner,
  PhoneDigitalProfile,
  SampleCardStatic,
} from "@/components/marketing/landing-card";

export function ProductDemo() {
  return (
    <section
      id="demo"
      className="landing-layer landing-stick z-[4] bg-[#F8FAFC] py-8 text-slate-900 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="mb-6 flex max-w-[760px] flex-col gap-3 sm:mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
            Product demonstration
          </span>
          <h2 className="font-serif-display text-[clamp(36px,5vw,60px)] leading-[1.02] tracking-[-0.01em]">
            One card, from the desk to the phone.
          </h2>
          <p className="font-manrope max-w-[560px] text-[16px] leading-[1.6] text-slate-600">
            Sample card for a professional profile. The QR code on the back opens
            the digital profile in any phone camera.
          </p>
        </div>

        <div className="grid grid-flow-col auto-cols-[82%] gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid-flow-row sm:auto-cols-auto sm:grid-cols-1 sm:gap-6 sm:overflow-visible sm:pb-0 lg:grid-cols-2">
          <div className="flex min-w-0 snap-start flex-col items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[380px] py-1">
                <SampleCardStatic side="front" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                Physical card · Front
              </span>
              <p className="line-clamp-2 font-manrope text-[14.5px] leading-[1.55] text-slate-600 sm:line-clamp-none">
                Name, role and contact details on a clean blue-framed layout,
                ready for print.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 snap-start flex-col items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[380px] py-1">
                <SampleCardStatic side="back" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                Physical card · Back
              </span>
              <p className="line-clamp-2 font-manrope text-[14.5px] leading-[1.55] text-slate-600 sm:line-clamp-none">
                The QR code is generated from your profile link, so it always
                points to the right page.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 snap-start flex-col items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[100px] sm:max-w-[200px]">
                <PhoneCameraScanner />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                QR code scanning
              </span>
              <p className="line-clamp-2 font-manrope text-[14.5px] leading-[1.55] text-slate-600 sm:line-clamp-none">
                Anyone can point a phone camera at the card. No app to install.
              </p>
            </div>
          </div>

          <div className="flex min-w-0 snap-start flex-col items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
            <div className="flex w-full flex-1 items-center justify-center">
              <div className="w-full max-w-[100px] sm:max-w-[200px]">
                <PhoneDigitalProfile name="Your Name" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
                Digital profile on a smartphone
              </span>
              <p className="line-clamp-2 font-manrope text-[14.5px] leading-[1.55] text-slate-600 sm:line-clamp-none">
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
