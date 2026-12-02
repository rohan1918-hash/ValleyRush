import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { fetchProductBySlug, fetchProducts, fetchSiteSettings } from "@/lib/data";
import { ApkActionButton } from "@/components/ApkActionButton";
import { formatPrice, getAvailabilityMeta } from "@/components/Formatters";
import { ProductGridItem } from "@/components/ProductGridItem";
import { Reveal } from "@/components/MotionPrimitives";
import { SmartImage } from "@/components/SmartImage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | VALLEY RUSH`,
      description: product.shortDescription,
      images: [{ url: product.imageUrl }],
    },
  };
}

async function ProductDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    fetchProductBySlug(slug),
    fetchSiteSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const relatedAll = await fetchProducts({ categorySlug: product.categorySlug });
  const related = relatedAll.filter((p) => p.id !== product.id).slice(0, 3);
  const priceText = formatPrice(product.price, product.currency, product.showPrice);
  const availability = getAvailabilityMeta(product.availability);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    category: product.categoryName,
    ...(product.showPrice && product.price !== null
      ? {
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: product.currency,
            availability:
              product.availability === "out_of_stock"
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
          },
        }
      : {}),
  };
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#6E6E73]">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 font-medium text-[#1D1D1F] hover:text-[#0071E3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Products</span>
          </Link>
          <span>/</span>
          {product.categorySlug && (
            <>
              <Link
                href={`/categories/${product.categorySlug}`}
                className="hover:text-[#1D1D1F]"
              >
                {product.categoryName}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[#1D1D1F]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Studio Image */}
          <div className="lg:col-span-7">
            <Reveal>
              <div className="relative overflow-hidden rounded-xl bg-[#F5F5F7] aspect-[4/3]">
                <SmartImage
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 660px"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>

          {/* Product Details & APK Ordering */}
          <div className="lg:col-span-5 flex flex-col">
            <Reveal delay={0.08}>
              <div className="flex items-center gap-3">
                {product.categorySlug && (
                  <Link
                    href={`/categories/${product.categorySlug}`}
                    className="text-xs font-medium uppercase tracking-wider text-[#6E6E73] hover:text-[#0071E3]"
                  >
                    {product.categoryName}
                  </Link>
                )}
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${availability.toneClass}`}
                >
                  {availability.label}
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                {product.name}
              </h1>

              {priceText && (
                <p className="mt-4 text-2xl font-medium text-[#1D1D1F]">{priceText}</p>
              )}

              <p className="mt-5 text-base leading-relaxed text-[#6E6E73]">
                {product.description}
              </p>

              {/* Critical APK Handoff Notice */}
              <div className="mt-8 rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#142B55]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#142B55]">
                      Official APK Ordering
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#1D1D1F]">
                      To complete your order, please continue through the official Valley Rush APK.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <ApkActionButton
                    apkUrl={settings.apkUrl}
                    productSlug={product.slug}
                    variant="primary"
                    className="w-full"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <Link
                      href="/support#apk-guide"
                      className="font-medium text-[#0071E3] hover:underline"
                    >
                      How to install the APK
                    </Link>
                    <span className="text-[#6E6E73]">
                      Bandipora Main Market &middot; 20 km
                    </span>
                  </div>
                </div>

                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-[#D2D2D7]/80 pt-4 text-[11px] text-[#6E6E73]">
                  <li>UPI, cards, wallets or COD</li>
                  <li>Delivery from ₹20 (min ₹100)</li>
                  <li>Free cancel before dispatch</li>
                  <li>3-day returns (damaged/wrong)</li>
                </ul>
              </div>

              {/* Specifications */}
              {product.specs.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
                    Specifications
                  </h2>
                  <dl className="mt-3 divide-y divide-[#D2D2D7] border-y border-[#D2D2D7]">
                    {product.specs.map((spec, idx) => (
                      <div key={idx} className="flex justify-between gap-4 py-3 text-sm">
                        <dt className="text-[#6E6E73]">{spec.label}</dt>
                        <dd className="text-right font-medium text-[#1D1D1F]">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </Reveal>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#D2D2D7] pt-14">
            <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              More in {product.categoryName}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductGridItem key={item.id} product={item} apkUrl={settings.apkUrl} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

export default function ProductDetailPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="aspect-[4/3] rounded-xl bg-[#F5F5F7] lg:col-span-7" />
            <div className="h-96 rounded-xl bg-[#F5F5F7] lg:col-span-5" />
          </div>
        </div>
      }
    >
      <ProductDetailContent params={props.params} />
    </Suspense>
  );
}
