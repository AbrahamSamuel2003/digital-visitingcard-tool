"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";

const schema = z.object({
  email: z.string().email("Enter a valid email address."),
});

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldError(null);

    const parsed = schema.safeParse({ email });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid email";
      setFieldError(msg);
      setError(msg);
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
    <div>
      <span className="mb-2 inline-block text-[11px] font-bold tracking-[0.18em] text-[#1f45d8] sm:mb-3 sm:text-xs">
        SS40 CARD STUDIO
      </span>
      <h1
        className="uppercase leading-[1.04] text-[#070b18] text-[28px] sm:text-[clamp(34px,3.6vw,50px)]"
        style={{ fontFamily: "Anton, Impact, sans-serif" }}
      >
        Reset your password
      </h1>
      <p className="mt-1.5 mb-5 text-xs leading-relaxed text-[#454b60] sm:mt-2.5 sm:mb-6 sm:text-[15px]">
        Enter your account email and we&apos;ll send you a password reset link.
      </p>

      {sent ? (
        <div className="space-y-4">
          <div className="rounded-[14px] border-2 border-[#1f45d8]/25 bg-white px-4 py-4 text-sm leading-relaxed text-[#070b18]">
            If an account exists for{" "}
            <strong className="font-bold">{email}</strong>, a password reset
            link has been generated.
          </div>
          <Link
            href="/login"
            className="block w-full rounded-full bg-[#1f45d8] py-3 text-center text-[14px] font-bold text-white transition-all hover:bg-[#101a45] active:scale-[0.98] sm:py-3.5 sm:text-[15px]"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="mb-3 rounded-xl bg-[#101a45] px-3.5 py-2.5 text-xs font-medium text-white sm:mb-4 sm:text-[13px]">
              {error}
            </div>
          )}

          <div className="mb-4 sm:mb-5">
            <label
              htmlFor="email"
              className="mb-1.5 block text-[13px] font-bold text-[#070b18]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={`w-full rounded-[14px] border-2 bg-white px-3.5 py-2.5 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:px-4 sm:py-3.5 sm:text-[15px] ${
                fieldError ? "border-[#c62828]" : "border-[#070b18]/15"
              }`}
            />
            {fieldError && (
              <p className="mt-1 text-xs font-medium text-[#c62828]">
                {fieldError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#1f45d8] py-3 text-[14px] font-bold text-white transition-all hover:bg-[#101a45] active:scale-[0.98] disabled:opacity-60 cursor-pointer sm:py-3.5 sm:text-[15px]"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

          <p className="mt-4 text-center text-[13px] text-[#454b60] sm:mt-5 sm:text-sm">
            Remember your password?{" "}
            <Link
              href="/login"
              className="font-bold text-[#1f45d8] underline underline-offset-[3px]"
            >
              Back to Sign In
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
