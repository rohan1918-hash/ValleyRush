import type { AvailabilityStatus } from "@/lib/db/types";

export function formatPrice(price: number | null, currency: string, showPrice: boolean): string | null {
  if (!showPrice || price === null || price === undefined) return null;
  const code = currency || "INR";
  const locale = code === "INR" ? "en-IN" : "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      maximumFractionDigits: price % 1 === 0 ? 0 : 2,
    }).format(price);
  } catch {
    return `${price.toLocaleString()} ${code}`;
  }
}

export function getAvailabilityMeta(status: AvailabilityStatus): {
  label: string;
  toneClass: string;
} {
  switch (status) {
    case "in_stock":
      return { label: "In Stock", toneClass: "text-[#1D1D1F] border-[#D2D2D7]" };
    case "limited":
      return { label: "Limited Stock", toneClass: "text-[#142B55] border-[#142B55]/30" };
    case "coming_soon":
      return { label: "Coming Soon", toneClass: "text-[#635BFF] border-[#635BFF]/30" };
    case "out_of_stock":
      return { label: "Currently Unavailable", toneClass: "text-[#6E6E73] border-[#D2D2D7]" };
  }
}
