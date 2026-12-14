"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { toast } from "sonner";
import { signUp } from "@/lib/auth-client";

const registerSchema = z
  .object({
    name: z.string().min(2, "Enter your name (at least 2 characters)."),
    email: z.string().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
    acceptedTerms: z
      .boolean()
      .refine((val) => val, {
        message: "Please accept the Terms and Privacy Policy to continue.",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });
    if (!parsed.success) {
      const nextErrors: {
        name?: string;
        email?: string;
        password?: string;
        confirmPassword?: string;
      } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name") nextErrors.name = issue.message;
        if (key === "email") nextErrors.email = issue.message;
        if (key === "password") nextErrors.password = issue.message;
        if (key === "confirmPassword") nextErrors.confirmPassword = issue.message;
      }
      setFieldErrors(nextErrors);
      setError(parsed.error.issues[0]?.message ?? "Please check your inputs");
      return;
    }

    setLoading(true);
    const { error: authError } = await signUp.email({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setLoading(false);

    if (authError) {
      setError(authError.message ?? "Unable to create account");
      return;
    }

    toast.success("Account created");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div>
      <span className="mb-1.5 inline-block text-[11px] font-bold tracking-[0.18em] text-[#1f45d8] sm:mb-2.5 sm:text-xs">
        SS40 CARD STUDIO
      </span>
      <h1
        className="uppercase leading-[1.03] text-[#070b18] text-[26px] sm:text-[clamp(32px,3.3vw,46px)]"
        style={{ fontFamily: "Anton, Impact, sans-serif" }}
      >
        Create your account
      </h1>
      <p className="mt-1 mb-3 text-xs leading-relaxed text-[#454b60] sm:mt-2 sm:mb-4 sm:text-[14px]">
        Start designing your print-ready card and digital profile.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="mb-2.5 rounded-xl bg-[#101a45] px-3 py-2 text-xs font-medium text-white sm:mb-3">
            {error}
          </div>
        )}

        <div className="mb-2.5 sm:mb-3">
          <label
            htmlFor="name"
            className="mb-1 block text-[12px] font-bold text-[#070b18] sm:text-[13px]"
          >
            Full name
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={`w-full rounded-[12px] border-2 bg-white px-3.5 py-2 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:rounded-[14px] sm:px-4 sm:py-2.5 sm:text-[15px] ${
              fieldErrors.name ? "border-[#c62828]" : "border-[#070b18]/15"
            }`}
          />
          {fieldErrors.name && (
            <p className="mt-0.5 text-[11px] font-medium text-[#c62828]">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div className="mb-2.5 sm:mb-3">
          <label
            htmlFor="email"
            className="mb-1 block text-[12px] font-bold text-[#070b18] sm:text-[13px]"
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
            className={`w-full rounded-[12px] border-2 bg-white px-3.5 py-2 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:rounded-[14px] sm:px-4 sm:py-2.5 sm:text-[15px] ${
              fieldErrors.email ? "border-[#c62828]" : "border-[#070b18]/15"
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-0.5 text-[11px] font-medium text-[#c62828]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="mb-2.5 sm:mb-3">
          <label
            htmlFor="password"
            className="mb-1 block text-[12px] font-bold text-[#070b18] sm:text-[13px]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Enter a password (min. 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={`w-full rounded-[12px] border-2 bg-white px-3.5 py-2 pr-16 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:rounded-[14px] sm:px-4 sm:py-2.5 sm:text-[15px] ${
                fieldErrors.password
                  ? "border-[#c62828]"
                  : "border-[#070b18]/15"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-bold text-[#1f45d8] cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-0.5 text-[11px] font-medium text-[#c62828]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="mb-2.5 sm:mb-3.5">
          <label
            htmlFor="confirmPassword"
            className="mb-1 block text-[12px] font-bold text-[#070b18] sm:text-[13px]"
          >
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className={`w-full rounded-[12px] border-2 bg-white px-3.5 py-2 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:rounded-[14px] sm:px-4 sm:py-2.5 sm:text-[15px] ${
              fieldErrors.confirmPassword
                ? "border-[#c62828]"
                : "border-[#070b18]/15"
            }`}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-0.5 text-[11px] font-medium text-[#c62828]">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <label className="mb-3.5 flex cursor-pointer items-center gap-2 text-xs text-[#070b18] sm:mb-4 sm:text-[13px]">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="h-4 w-4 shrink-0 accent-[#1f45d8]"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-bold text-[#1f45d8] underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="font-bold text-[#1f45d8] underline"
            >
              Privacy Policy
            </Link>
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#1f45d8] py-2.5 text-[14px] font-bold text-white transition-all hover:bg-[#101a45] active:scale-[0.98] disabled:opacity-60 cursor-pointer sm:py-3.5 sm:text-[15px]"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-3 text-center text-[13px] text-[#454b60] sm:mt-4 sm:text-sm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-[#1f45d8] underline underline-offset-[3px]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
