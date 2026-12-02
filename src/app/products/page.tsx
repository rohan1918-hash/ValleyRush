import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchCategories, fetchProducts, fetchSiteSettings } from "@/lib/data";
import { ApkActionButton } from "@/components/ApkActionButton";
import { ProductsBrowser } from "@/components/ProductsBrowser";
import { Reveal } from "@/components/MotionPrimitives";
import { SmartImage } from "@/components/SmartImage";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Explore what Valley Rush sells across Bandipora and download the official Valley Rush app for live store stock and ordering.",
};

async function ProductsContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const [resolvedParams, products, categories, settings] = await Promise.all([
    searchParams,
    fetchProducts(),
    fetchCategories(),
    fetchSiteSettings(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Reveal>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
            Product Discovery
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
            What We Deliver
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">
            We do not manage orders or static stock counts on the website. Download the Valley Rush
            app on Google Play to view live shop inventory, prices, and delivery within 20 km of
            Bandipora Main Market.
          </p>
        </div>
      </Reveal>

      <div className="mt-10">
        {products.length === 0 ? (
          <div className="space-y-12">
            <div className="rounded-2xl border border-[#D2D2D7] bg-[#F5F5F7] p-8 sm:p-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#142B55]">
                  Live Stock &amp; Ordering Only in the App
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Download the Valley Rush app to browse live inventory &amp; order.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
                  Below are all the categories we sell inside the Valley Rush app. Open the app to
                  compare nearby Bandipora stores, see real-time stock, check MRP discounts, and
                  pay by Cash or UPI when your order arrives.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <ApkActionButton apkUrl={settings.apkUrl} variant="primary" />
                  <Link
                    href="/categories"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
                  >
                    <span>Explore Categories</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Categories Available in the App
              </h2>
              <p className="mt-1.5 text-sm text-[#6E6E73]">
                Select any department to see what we deliver or open the app to shop live stock.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <Link key={cat.id} href={`/categories/${cat.slug}`} className="group block">
                    <div className="relative overflow-hidden rounded-xl bg-[#F5F5F7] aspect-[4/3]">
                      <SmartImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-4 text-lg font-medium tracking-tight text-[#1D1D1F] transition-colors group-hover:text-[#0071E3]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                      {cat.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <ProductsBrowser
            initialProducts={products}
            categories={categories}
            apkUrl={settings.apkUrl}
            initialCategorySlug={resolvedParams.category || "all"}
            initialQuery={resolvedParams.q || ""}
          />
        )}
      </div>
    </div>
  );
}

export default function ProductsPage(props: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="h-10 w-48 rounded bg-[#F5F5F7]" />
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[4/3] rounded-xl bg-[#F5F5F7]" />
            ))}
          </div>
        </div>
      }
    >
      <ProductsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
