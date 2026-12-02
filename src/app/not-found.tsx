import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:py-32">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">Error 404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
        Page not found.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#6E6E73] sm:text-base">
        The link you followed may be outdated or moved. Explore the departments we deliver in
        Bandipora or open the Valley Rush app for live stock.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
        >
          Go Home
        </Link>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-6 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
        >
          <span>Explore Categories</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/apk"
          className="rounded-full border border-[#D2D2D7] bg-[#F5F5F7] px-6 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
        >
          Get the App
        </Link>
      </div>
    </div>
  );
}
