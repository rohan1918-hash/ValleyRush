"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import type { PublicUser } from "@/lib/db/types";

export default function SignupPage() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, confirmPassword }),
      });
      const data = (await res.json()) as {
        user?: PublicUser;
        verificationToken?: string;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Unable to create your account.");
        return;
      }

      setUser(data.user);
      if (data.verificationToken) {
        setVerificationToken(data.verificationToken);
      } else {
        router.push("/settings");
        router.refresh();
      }
    } catch {
      setError("Network error while creating account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0071E3]">
          Account Created
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Verify your email
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
          Your Valley Rush account is active. Click below to verify your email address right away,
          or continue to your settings.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link
            href={`/verify-email?token=${encodeURIComponent(verificationToken)}`}
            className="rounded-full bg-[#0071E3] py-3 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
          >
            Verify Email Address
          </Link>
          <Link
            href="/settings"
            className="rounded-full border border-[#D2D2D7] py-3 text-sm font-medium text-[#1D1D1F] hover:border-[#1D1D1F]"
          >
            Continue to Settings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          Create Account
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Join Valley Rush
        </h1>
        <p className="mt-2 text-sm text-[#6E6E73]">
          Personalize preferences, search history, and account security settings.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] px-4 py-3 text-xs font-medium text-[#1D1D1F]"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-[#1D1D1F]">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-[#1D1D1F]">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-xs font-medium text-[#1D1D1F]">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters with letters and numbers"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="signup-confirm" className="block text-xs font-medium text-[#1D1D1F]">
            Confirm password
          </label>
          <input
            id="signup-confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your password"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <p className="text-[11px] leading-relaxed text-[#6E6E73]">
          We collect only your name, email, and password to create your account. By continuing, you
          agree to our{" "}
          <Link href="/policies/terms-of-use" className="text-[#0071E3] hover:underline">
            Terms of Use
          </Link>{" "}
          and{" "}
          <Link href="/policies/privacy-policy" className="text-[#0071E3] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#0071E3] py-3 text-sm font-medium text-white transition-colors hover:bg-[#0062C4] disabled:opacity-50"
        >
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-[#6E6E73]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#0071E3] hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
