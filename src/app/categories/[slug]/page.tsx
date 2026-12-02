import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { fetchCategoryBySlug, fetchProducts, fetchSiteSettings } from "@/lib/data";
import { ApkActionButton } from "@/components/ApkActionButton";
import { ProductGridItem } from "@/components/ProductGridItem";
import { Reveal } from "@/components/MotionPrimitives";
import { SmartImage } from "@/components/SmartImage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await fetchCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found" };
  return {
    title: category.name,
    description: category.description,
    openGraph: {
      title: `${category.name} | VALLEY RUSH`,
      description: category.description,
      images: [{ url: category.imageUrl }],
    },
  };
}

async function CategoryDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [category, products, settings] = await Promise.all([
    fetchCategoryBySlug(slug),
    fetchProducts({ categorySlug: slug }),
    fetchSiteSettings(),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>All Categories</span>
      </Link>

      <Reveal>
        <div className="mt-6 grid grid-cols-1 items-center gap-8 border-b border-[#D2D2D7] pb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
              Category &middot; Available in App
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
              {category.name}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6E6E73]">
              {category.description}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl bg-[#F5F5F7] aspect-[4/3]">
              <SmartImage
                src={category.imageUrl}
                alt={category.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </Reveal>

      {products.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#D2D2D7] bg-[#F5F5F7] px-6 py-14 text-center sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#142B55]">
            Live Stock &amp; Ordering
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            Check live {category.name.toLowerCase()} availability in the Valley Rush app.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#6E6E73]">
            We do not manage orders or static stock counts on the website. Download the official
            Valley Rush app on Google Play to see live store shelves, compare local Bandipora
            sellers, and pay by cash or UPI on arrival.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <ApkActionButton apkUrl={settings.apkUrl} variant="primary" />
            <Link
              href="/categories"
              className="inline-flex items-center rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
            >
              View all categories
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductGridItem key={product.id} product={product} apkUrl={settings.apkUrl} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoryDetailPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="h-44 rounded-xl bg-[#F5F5F7]" />
        </div>
      }
    >
      <CategoryDetailContent params={props.params} />
    </Suspense>
  );
}
