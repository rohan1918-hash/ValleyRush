import Link from "next/link";
import type { Product } from "@/lib/db/types";
import { ApkActionButton } from "./ApkActionButton";
import { formatPrice, getAvailabilityMeta } from "./Formatters";
import { SmartImage } from "./SmartImage";

interface ProductGridItemProps {
  product: Product;
  apkUrl: string;
}

export function ProductGridItem({ product, apkUrl }: ProductGridItemProps) {
  const priceText = formatPrice(product.price, product.currency, product.showPrice);
  const availability = getAvailabilityMeta(product.availability);

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-[#D2D2D7]/70 bg-white p-4 transition-colors hover:border-[#1D1D1F]/30">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F5F5F7]"
      >
        <SmartImage
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E73]">
          <span className="truncate">{product.categoryName ?? "Department"}</span>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${availability.toneClass}`}
          >
            {availability.label}
          </span>
        </div>

        <Link href={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-[#1D1D1F] transition-colors group-hover:text-[#0071E3]">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-sm leading-relaxed text-[#6E6E73]">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-[#D2D2D7]/70 pt-3.5">
            {priceText ? (
              <span className="text-sm font-semibold text-[#1D1D1F]">{priceText}</span>
            ) : (
              <span className="text-xs font-medium text-[#6E6E73]">Live price in app</span>
            )}

            <div className="flex shrink-0 items-center gap-3">
              <Link
                href={`/products/${product.slug}`}
                className="text-xs font-medium text-[#1D1D1F] transition-colors hover:text-[#0071E3]"
              >
                Details
              </Link>
              <ApkActionButton apkUrl={apkUrl} productSlug={product.slug} variant="inline" />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
