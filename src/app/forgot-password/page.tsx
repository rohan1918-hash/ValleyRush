"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        message?: string;
        resetToken?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Unable to process request.");
        return;
      }
      setStatusMessage(
        data.message ??
          "If an account exists for that email, password reset instructions have been issued."
      );
      if (data.resetToken) {
        setResetToken(data.resetToken);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          Password Recovery
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm text-[#6E6E73]">
          Enter your account email address to receive a secure reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        {error && (
          <div className="rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] px-4 py-3 text-xs text-[#1D1D1F]">
            {error}
          </div>
        )}
        {statusMessage && (
          <div className="rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] px-4 py-4 text-xs leading-relaxed text-[#1D1D1F]">
            <p>{statusMessage}</p>
            {resetToken && (
              <Link
                href={`/reset-password?token=${encodeURIComponent(resetToken)}`}
                className="mt-3 inline-block font-medium text-[#0071E3] hover:underline"
              >
                Open Password Reset Page &rarr;
              </Link>
            )}
          </div>
        )}

        <div>
          <label htmlFor="forgot-email" className="block text-xs font-medium text-[#1D1D1F]">
            Email address
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="mt-1.5 w-full rounded-xl border border-[#D2D2D7] bg-white px-4 py-3 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#0071E3] py-3 text-sm font-medium text-white transition-colors hover:bg-[#0062C4] disabled:opacity-50"
        >
          {submitting ? "Sending..." : "Request Reset Link"}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-[#6E6E73]">
        Remembered your password?{" "}
        <Link href="/login" className="font-medium text-[#0071E3] hover:underline">
          Back to Login
        </Link>
      </p>
    </div>
  );
}
