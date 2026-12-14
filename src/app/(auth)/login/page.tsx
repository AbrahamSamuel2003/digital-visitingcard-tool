"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean().optional(),
});

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "email") nextErrors.email = issue.message;
        if (issue.path[0] === "password") nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      setError(parsed.error.issues[0]?.message ?? "Invalid credentials");
      return;
    }

    setLoading(true);
    const { error: authError } = await signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
      rememberMe: parsed.data.rememberMe,
    });
    setLoading(false);

    if (authError) {
      setError(authError.message ?? "Invalid email or password");
      return;
    }

    toast.success("Signed in successfully");
    router.push(callbackUrl);
    router.refresh();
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
        Sign in to your account
      </h1>
      <p className="mt-1.5 mb-4 text-xs leading-relaxed text-[#454b60] sm:mt-2.5 sm:mb-6 sm:text-[15px]">
        Manage your digital profiles, visiting cards, and QR codes.
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="mb-3 rounded-xl bg-[#101a45] px-3.5 py-2.5 text-xs font-medium text-white sm:mb-4 sm:text-[13px]">
            {error}
          </div>
        )}

        <div className="mb-3 sm:mb-4">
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
              fieldErrors.email ? "border-[#c62828]" : "border-[#070b18]/15"
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium text-[#c62828]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="mb-3 sm:mb-4">
          <div className="mb-1.5 flex items-center justify-between text-[13px] font-bold text-[#070b18]">
            <label htmlFor="password">Password</label>
            <Link
              href="/forgot-password"
              className="text-[#1f45d8] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={`w-full rounded-[14px] border-2 bg-white px-3.5 py-2.5 pr-16 text-[14px] font-medium text-[#070b18] outline-none transition-all focus:border-[#1f45d8] focus:ring-4 focus:ring-[#1f45d8]/15 sm:px-4 sm:py-3.5 sm:text-[15px] ${
                fieldErrors.password ? "border-[#c62828]" : "border-[#070b18]/15"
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

        <label className="mb-4 flex cursor-pointer items-center gap-2.5 text-[13px] text-[#070b18] sm:mb-5 sm:text-sm">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 accent-[#1f45d8] sm:h-[18px] sm:w-[18px]"
          />
          <span>Remember me on this device</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#1f45d8] py-3 text-[14px] font-bold text-white transition-all hover:bg-[#101a45] active:scale-[0.98] disabled:opacity-60 cursor-pointer sm:py-3.5 sm:text-[15px]"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px] text-[#454b60] sm:mt-5 sm:text-sm">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-bold text-[#1f45d8] underline underline-offset-[3px]"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#454b60]">
          Loading sign-in form...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
