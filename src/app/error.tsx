"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function SegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Valley Rush route error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
        Temporary Issue
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
        We ran into an unexpected error while loading this page. Try reloading the view or return
        home.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[#D2D2D7] px-6 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
        >
          Go Home
        </Link>
        <Link
          href="/contact"
          className="rounded-full border border-[#D2D2D7] bg-[#F5F5F7] px-6 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
