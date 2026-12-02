import Link from "next/link";
import { ArrowUpRight, Smartphone } from "lucide-react";

interface ApkActionButtonProps {
  apkUrl: string;
  productSlug?: string;
  label?: string;
  variant?: "primary" | "secondary" | "inline";
  className?: string;
}

export function ApkActionButton({
  apkUrl,
  productSlug,
  label = "OPEN VALLEY RUSH APK",
  variant = "primary",
  className = "",
}: ApkActionButtonProps) {
  const hasConfiguredUrl = apkUrl.trim().length > 0;
  const fallbackHref = productSlug
    ? `/apk?product=${encodeURIComponent(productSlug)}`
    : "/apk";

  if (variant === "inline") {
    return hasConfiguredUrl ? (
      <a
        href={apkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-[#0071E3] transition-colors hover:text-[#142B55] ${className}`}
      >
        <span>Order Through APK</span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    ) : (
      <Link
        href={fallbackHref}
        className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-[#0071E3] transition-colors hover:text-[#142B55] ${className}`}
      >
        <span>Order Through APK</span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </Link>
    );
  }

  const baseStyles =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#0071E3] px-6 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#0062C4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
      : "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#1D1D1F] bg-white px-6 py-3 text-sm font-medium tracking-wide text-[#1D1D1F] transition-colors hover:bg-[#1D1D1F] hover:text-white";

  if (hasConfiguredUrl) {
    return (
      <a
        href={apkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${baseStyles} ${className}`}
      >
        <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  return (
    <Link href={fallbackHref} className={`${baseStyles} ${className}`}>
      <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
