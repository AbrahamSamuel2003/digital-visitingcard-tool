import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PublicCardNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-sm space-y-3 rounded-2xl border border-border bg-card p-8 shadow-sm">
        <p className="font-mono text-xs font-semibold text-muted-foreground">
          404
        </p>
        <h1 className="text-lg font-bold text-foreground">
          Visiting Card Not Found
        </h1>
        <p className="text-sm text-muted-foreground">
          The QR code or profile link you scanned does not match an active
          visiting card.
        </p>
        <Link href="/" className="inline-block pt-2">
          <Button variant="outline" size="sm">
            Go to SS40 Card Studio
          </Button>
        </Link>
      </div>
    </div>
  );
}

