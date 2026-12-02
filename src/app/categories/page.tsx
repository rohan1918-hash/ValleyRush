import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchCategories } from "@/lib/data";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { SmartImage } from "@/components/SmartImage";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore Valley Rush product categories and curated collections.",
};

async function CategoriesContent() {
  const categories = await fetchCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Reveal>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
            Collections
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
            Categories
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">
            Everything from fresh mangoes and daily pharmacy care to clothing, laptops, and home
            appliances. Pick a category to see what is in stock near Bandipora.
          </p>
        </div>
      </Reveal>

      {categories.length === 0 ? (
        <div className="mt-12 rounded-xl bg-[#F5F5F7] p-12 text-center">
          <p className="text-sm text-[#6E6E73]">No categories are published yet.</p>
        </div>
      ) : (
        <StaggerGrid className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <StaggerItem key={cat.id}>
              <Link href={`/categories/${cat.slug}`} className="group block">
                <div className="relative overflow-hidden rounded-xl bg-[#F5F5F7] aspect-[4/3]">
                  <SmartImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4">
                  <h2 className="text-xl font-medium tracking-tight text-[#1D1D1F] transition-colors group-hover:text-[#0071E3]">
                    {cat.name}
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
                  {cat.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#0071E3]">
                  <span>Browse collection</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="h-10 w-52 rounded bg-[#F5F5F7]" />
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[4/3] rounded-xl bg-[#F5F5F7]" />
            ))}
          </div>
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
