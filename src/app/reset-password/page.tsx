"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-[#1D1D1F]">Missing reset token</h1>
        <p className="mt-2 text-sm text-[#6E6E73]">
          Please request a new password reset link.
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-block rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white"
        >
          Request Reset Link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Password updated
        </h1>
        <p className="mt-3 text-sm text-[#6E6E73]">
          Your password has been securely updated. Sign in with your new credentials.
        </p>
        <Link
          href="/login"
          className="mt-7 inline-block rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          Security
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Choose a new password
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        {error && (
          <div className="rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] px-4 py-3 text-xs text-[#1D1D1F]">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="reset-password" className="block text-xs font-medium text-[#1D1D1F]">
            New password
          </label>
          <input
            id="reset-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters with letters and numbers"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="reset-confirm" className="block text-xs font-medium text-[#1D1D1F]">
            Confirm new password
          </label>
          <input
            id="reset-confirm"
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#0071E3] py-3 text-sm font-medium text-white hover:bg-[#0062C4] disabled:opacity-50"
        >
          {submitting ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-[#6E6E73]">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
