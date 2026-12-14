"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!token) {
      setError("Missing or invalid reset token.");
      return;
    }

    const parsed = resetSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      const nextErrors: { password?: string; confirmPassword?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "password") nextErrors.password = issue.message;
        if (issue.path[0] === "confirmPassword")
          nextErrors.confirmPassword = issue.message;
      }
      setFieldErrors(nextErrors);
      setError(parsed.error.issues[0]?.message ?? "Invalid password");
      return;
    }

    setLoading(true);
    const { error: resetError } = await authClient.resetPassword({
      newPassword: parsed.data.password,
      token,
    });
    setLoading(false);

    if (resetError) {
      setError(resetError.message ?? "Failed to reset password");
      return;
    }

    toast.success("Password updated. Please sign in.");
    router.push("/login");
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
        Choose a new password
      </h1>
      <p className="mt-1.5 mb-4 text-xs leading-relaxed text-[#454b60] sm:mt-2.5 sm:mb-6 sm:text-[15px]">
        Enter a strong password of at least 8 characters.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="mb-3 rounded-xl bg-[#101a45] px-3.5 py-2.5 text-xs font-medium text-white sm:mb-4 sm:text-[13px]">
            {error}
          </div>
        )}

        <div className="mb-3 sm:mb-4">
          <label
            htmlFor="password"
            className="mb-1.5 block text-[13px] font-bold text-[#070b18]"
          >
            New Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Enter a new password (min. 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={`w-full rounded-[14px] border-2 bg-white px-3.5 py-2.5 pr-16 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:px-4 sm:py-3.5 sm:text-[15px] ${
                fieldErrors.password
                  ? "border-[#c62828]"
                  : "border-[#070b18]/15"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1.5 text-xs font-bold text-[#1f45d8] cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs font-medium text-[#c62828]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="mb-4 sm:mb-5">
          <label
            htmlFor="confirmPassword"
            className="mb-1.5 block text-[13px] font-bold text-[#070b18]"
          >
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className={`w-full rounded-[14px] border-2 bg-white px-3.5 py-2.5 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:px-4 sm:py-3.5 sm:text-[15px] ${
              fieldErrors.confirmPassword
                ? "border-[#c62828]"
                : "border-[#070b18]/15"
            }`}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-xs font-medium text-[#c62828]">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#1f45d8] py-3 text-[14px] font-bold text-white transition-all hover:bg-[#101a45] active:scale-[0.98] disabled:opacity-60 cursor-pointer sm:py-3.5 sm:text-[15px]"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px] text-[#454b60] sm:mt-5 sm:text-sm">
        <Link
          href="/login"
          className="font-bold text-[#1f45d8] underline underline-offset-[3px]"
        >
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#454b60]">
          Loading reset form...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
