import { GetStartedButton } from "@/components/marketing/get-started-button";

export function FinalCta() {
  return (
    <section
      id="about"
      className="bg-primary py-16 text-primary-foreground sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest opacity-75">
          SS40 NETWORK Identity Platform
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Create your visiting card once. Keep it accurate forever.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
          Build your digital profile, customize a print-ready front and back
          visiting card, and share your dynamic QR code everywhere.
        </p>
        <div className="mt-8 flex justify-center">
          <GetStartedButton
            size="lg"
            className="bg-brand-accent text-brand-accent-foreground hover:bg-brand-accent/90"
          />
        </div>
      </div>
    </section>
  );
}

