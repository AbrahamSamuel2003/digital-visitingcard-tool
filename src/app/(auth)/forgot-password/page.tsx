"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = schema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }

    setLoading(true);
    const { error: resetError } = await authClient.requestPasswordReset({
      email: parsed.data.email,
      redirectTo: "/reset-password",
    });
    setLoading(false);

    if (resetError) {
      setError(resetError.message ?? "Could not send reset link");
      return;
    }

    setSent(true);
  }

  return (
    <Card>
      <CardHeader className="p-5 sm:p-6">
        <CardTitle className="text-xl">Reset your password</CardTitle>
        <CardDescription>
          Enter your account email and we&apos;ll send you a password reset link.
        </CardDescription>
      </CardHeader>

      {sent ? (
        <CardContent className="space-y-3 p-5 pt-0 sm:space-y-4 sm:p-6">
          <div className="rounded-lg border border-border bg-secondary p-4 text-sm text-foreground">
            If an account exists for <strong>{email}</strong>, a password reset
            link has been generated.
          </div>
          <Link href="/login" className="block">
            <Button variant="outline" className="w-full">
              Return to Sign In
            </Button>
          </Link>
        </CardContent>
      ) : (
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-3 p-5 pt-0 sm:space-y-4 sm:p-6">
            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-xs font-medium text-foreground"
              >
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 px-5 pb-5 sm:px-6 sm:pb-6">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
            <Link
              href="/login"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Back to Sign In
            </Link>
          </CardFooter>
        </form>
      )}
    </Card>
  );
}

