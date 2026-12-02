"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthContext";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<"loading" | "verified" | "error" | "idle">(
    token ? "loading" : "idle"
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json()) as { verified?: boolean; error?: string };
        if (res.ok && data.verified) {
          setStatus("verified");
          setMessage("Your email address is now verified.");
          await refreshUser();
        } else {
          setStatus("error");
          setMessage(data.error ?? "Verification failed.");
        }
      } catch {
        setStatus("error");
        setMessage("Unable to verify email right now.");
      }
    })();
  }, [token, refreshUser]);

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
        Email Verification
      </p>
      {status === "loading" && (
        <p className="mt-4 text-base text-[#1D1D1F]">Verifying your email address...</p>
      )}
      {status === "verified" && (
        <>
          <h1 className="mt-2 text-3xl font-semibold text-[#1D1D1F]">Email verified</h1>
          <p className="mt-3 text-sm text-[#6E6E73]">{message}</p>
          <Link
            href="/settings"
            className="mt-7 inline-block rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white"
          >
            Return to Settings
          </Link>
        </>
      )}
      {status === "error" && (
        <>
          <h1 className="mt-2 text-3xl font-semibold text-[#1D1D1F]">Verification unsuccessful</h1>
          <p className="mt-3 text-sm text-[#6E6E73]">{message}</p>
          <Link
            href="/settings"
            className="mt-7 inline-block rounded-full border border-[#D2D2D7] px-7 py-3 text-sm font-medium text-[#1D1D1F]"
          >
            Account Settings
          </Link>
        </>
      )}
      {status === "idle" && (
        <>
          <h1 className="mt-2 text-3xl font-semibold text-[#1D1D1F]">Verify your email</h1>
          <p className="mt-3 text-sm text-[#6E6E73]">
            Open the verification link provided after registration, or request a new link from
            Account Settings.
          </p>
          <Link
            href="/settings"
            className="mt-7 inline-block rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white"
          >
            Go to Settings
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-[#6E6E73]">Verifying...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
