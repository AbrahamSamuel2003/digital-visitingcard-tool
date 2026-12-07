export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        Terms and Conditions
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        SS40 NETWORK · Digital Visiting Card Creator
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            1. Acceptable Use
          </h2>
          <p>
            You are responsible for the accuracy and legality of the contact
            details, logos, and images you publish on your visiting cards and
            digital profiles.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            2. Dynamic QR Availability
          </h2>
          <p>
            Published digital profiles remain accessible at their permanent QR
            URL while active. Unpublishing or archiving a card immediately
            disables public access to that profile.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            3. Support
          </h2>
          <p>
            For assistance, reach out to{" "}
            <a
              href="mailto:support@ss40network.com"
              className="text-brand-accent underline"
            >
              support@ss40network.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

