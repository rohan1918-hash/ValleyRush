"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import type { PublicUser } from "@/lib/db/types";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextUrl = searchParams.get("next");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error ?? "Invalid email or password.");
        return;
      }

      setUser(data.user);
      const safeNext =
        nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")
          ? nextUrl
          : data.user.role === "admin"
            ? "/admin"
            : "/";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          Account Access
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Sign in to Valley Rush
        </h1>
        <p className="mt-2 text-sm text-[#6E6E73]">
          Manage your profile, preferences, and saved browsing settings.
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
          <label htmlFor="login-email" className="block text-xs font-medium text-[#1D1D1F]">
            Email address
          </label>
          <input
            id="login-email"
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
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#1D1D1F]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#0071E3] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[#6E6E73] cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-[#D2D2D7] accent-[#0071E3]"
          />
          <span>Keep me signed in for 30 days</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#0071E3] py-3 text-sm font-medium text-white transition-colors hover:bg-[#0062C4] disabled:opacity-50"
        >
          {submitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-[#6E6E73]">
        New to Valley Rush?{" "}
        <Link href="/signup" className="font-medium text-[#0071E3] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-24 text-center text-sm text-[#6E6E73]">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
