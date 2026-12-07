export function AboutSection() {
  return (
    <section
      id="about"
      className="landing-layer landing-stick z-[5] bg-[#F7F3EA] py-8 text-slate-900 sm:py-28 lg:py-32"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-6 px-5 sm:gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col gap-5">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600">
            About
          </span>
          <h2 className="font-serif-display text-[clamp(36px,5vw,64px)] leading-[1.02] tracking-[-0.01em]">
            Made for people who still hand over a card.
          </h2>
          <span className="mt-1 block h-1 w-16 rounded-full bg-[#FFC46B]" />
          <p className="font-manrope max-w-[540px] text-[17px] leading-[1.65] text-slate-600">
            SS40 NETWORK builds tools for professional networking. SS40 Cards
            keeps what people like about a printed card and removes the part that
            goes out of date: when your details change, you edit your profile
            and the same card keeps working.
          </p>
        </div>

        <div className="grid gap-0">
          <div className="flex flex-col gap-1.5 border-t border-[#E4DAC2] py-3 sm:py-6">
            <h3 className="font-manrope text-[20px] font-bold text-slate-900">
              Print first
            </h3>
            <p className="font-manrope text-[15.5px] leading-[1.6] text-slate-600">
              Front and back layouts, print-ready PDF, and a live preview before
              you download.
            </p>
          </div>
          <div className="flex flex-col gap-1.5 border-t border-[#E4DAC2] py-3 sm:py-6">
            <h3 className="font-manrope text-[20px] font-bold text-slate-900">
              Always current
            </h3>
            <p className="font-manrope text-[15.5px] leading-[1.6] text-slate-600">
              The QR code links to your digital profile, so edits show up without
              a reprint.
            </p>
          </div>
          <div className="flex flex-col gap-1.5 border-y border-[#E4DAC2] py-3 sm:py-6">
            <h3 className="font-manrope text-[20px] font-bold text-slate-900">
              Easy to receive
            </h3>
            <p className="font-manrope text-[15.5px] leading-[1.6] text-slate-600">
              Scan with the phone camera, read the profile, and save the contact
              in one tap.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

