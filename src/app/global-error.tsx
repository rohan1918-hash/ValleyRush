"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Valley Rush root error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-[#1D1D1F]">
        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
            Valley Rush
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Unable to load page</h1>
          <p className="mt-3 text-sm text-[#6E6E73]">
            An unexpected application error occurred. Please try again.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white"
            >
              Reload
            </button>
            <Link
              href="/"
              className="rounded-full border border-[#D2D2D7] px-6 py-2.5 text-sm font-medium text-[#1D1D1F]"
            >
              Go Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
