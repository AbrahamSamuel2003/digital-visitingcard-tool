export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        Privacy Policy
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        SS40 NETWORK · Digital Visiting Card Creator
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            1. Information You Control
          </h2>
          <p>
            You decide which personal and professional fields (phone number,
            email, address, social profiles) are marked as publicly visible on
            your digital visiting card. Private fields are never exposed by the
            public profile endpoint.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            2. Account &amp; Session Security
          </h2>
          <p>
            Passwords are securely hashed and never stored in plain text. Only
            authenticated account owners can edit, publish, unpublish, or
            archive their visiting cards.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            3. Contact
          </h2>
          <p>
            For privacy questions or data removal requests, contact{" "}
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

