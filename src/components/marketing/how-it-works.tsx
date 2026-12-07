const STEPS = [
  {
    step: "01",
    title: "Create Your Profile",
    description:
      "Enter your personal and professional details, upload your photo or company logo, and choose which fields are public.",
  },
  {
    step: "02",
    title: "Design Your Card",
    description:
      "Select a template across 6 categories and customize both front and back sides with live preview.",
  },
  {
    step: "03",
    title: "Generate QR Code",
    description:
      "Automatically embed a permanent QR code linked to your digital profile URL—never tied to static text.",
  },
  {
    step: "04",
    title: "Share & Connect",
    description:
      "Download your print-ready PDF, print your cards once, and let contacts scan to view and save your details.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-border bg-background py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-accent">
            Workflow
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How It Works
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Go from profile setup to print-ready visiting cards in four
            structured steps.
          </p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="flex flex-col justify-between bg-card p-6"
            >
              <div>
                <span className="font-mono text-xs font-bold text-brand-accent">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

