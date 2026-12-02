import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface PolicyShellProps {
  title: string;
  effectiveMeta?: string;
  intro?: ReactNode;
  children: ReactNode;
}

export function PolicyShell({
  title,
  effectiveMeta = "Effective 14 October 2026 · Version 2026-10",
  intro,
  children,
}: PolicyShellProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Link
        href="/policies"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>All policies</span>
      </Link>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-xs font-medium text-[#6E6E73]">{effectiveMeta}</p>

      {intro && <div className="mt-5 text-sm leading-relaxed text-[#6E6E73]">{intro}</div>}

      <div className="mt-10 space-y-8 border-t border-[#D2D2D7] pt-8 text-sm leading-relaxed text-[#6E6E73]">
        {children}
      </div>
    </div>
  );
}
