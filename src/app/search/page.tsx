import type { Metadata } from "next";
import { Suspense } from "react";
import { fetchSearchResults, fetchSiteSettings } from "@/lib/data";
import { SearchPageClient } from "@/components/SearchPageClient";

export const metadata: Metadata = {
  title: "Search",
  description: "Search products, categories, and specifications on Valley Rush.",
};

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolved = await searchParams;
  const query = (resolved.q ?? "").trim();
  const [results, settings] = await Promise.all([
    fetchSearchResults(query),
    fetchSiteSettings(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
          Search
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F]">
          Find anything in Valley Rush.
        </h1>
      </div>

      <div className="mt-8">
        <SearchPageClient
          initialQuery={query}
          initialProducts={results.products}
          initialCategories={results.categories}
          initialSuggestions={results.suggestions}
          apkUrl={settings.apkUrl}
        />
      </div>
    </div>
  );
}

export default function SearchPage(props: { searchParams: Promise<{ q?: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="h-12 w-full rounded-xl bg-[#F5F5F7]" />
        </div>
      }
    >
      <SearchContent searchParams={props.searchParams} />
    </Suspense>
  );
}
