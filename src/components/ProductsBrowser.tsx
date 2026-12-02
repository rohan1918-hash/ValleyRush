"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Category, Product } from "@/lib/db/types";
import { useDebouncedValue } from "@/lib/client-fetch";
import { ProductGridItem } from "./ProductGridItem";

const PAGE_SIZE = 12;

interface ProductsBrowserProps {
  initialProducts: Product[];
  categories: Category[];
  apkUrl: string;
  initialCategorySlug?: string;
  initialQuery?: string;
}

export function ProductsBrowser({
  initialProducts,
  categories,
  apkUrl,
  initialCategorySlug = "all",
  initialQuery = "",
}: ProductsBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [availability, setAvailability] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "name_asc">(
    "featured"
  );
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query, 250);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) return false;
      if (availability !== "all" && p.availability !== availability) return false;
      if (q) {
        const hay = `${p.name} ${p.shortDescription} ${p.description} ${p.categoryName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return (a.price ?? 999999) - (b.price ?? 999999);
      if (sortBy === "price_desc") return (b.price ?? -1) - (a.price ?? -1);
      if (sortBy === "name_asc") return a.name.localeCompare(b.name);
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [initialProducts, selectedCategory, availability, debouncedQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  return (
    <div>
      {/* Filter & Search Bar */}
      <div className="border-y border-[#D2D2D7] py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E73]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter products by name or feature..."
              className="w-full rounded-full border border-[#D2D2D7] bg-white py-2 pl-10 pr-9 text-sm text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E73] hover:text-[#1D1D1F]"
                aria-label="Clear filter"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="availability-filter">
              Availability
            </label>
            <select
              id="availability-filter"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
            >
              <option value="all">All Availability</option>
              <option value="in_stock">Available</option>
              <option value="limited">Limited Availability</option>
              <option value="coming_soon">Coming Soon</option>
              <option value="out_of_stock">Currently Unavailable</option>
            </select>

            <label className="sr-only" htmlFor="sort-filter">
              Sort products
            </label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "featured" | "price_asc" | "price_desc" | "name_asc"
                )
              }
              className="rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="name_asc">Sort: Name (A–Z)</option>
              <option value="price_asc">Sort: Price (Low to High)</option>
              <option value="price_desc">Sort: Price (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "bg-[#1D1D1F] text-white"
                : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]"
            }`}
          >
            All ({initialProducts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-[#1D1D1F] text-white"
                  : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-6 flex items-center justify-between text-xs text-[#6E6E73]">
        <span>
          Showing {filtered.length} {filtered.length === 1 ? "product" : "products"}
        </span>
        {(selectedCategory !== "all" || availability !== "all" || query) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setAvailability("all");
              setQuery("");
            }}
            className="font-medium text-[#0071E3] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="my-16 rounded-xl bg-[#F5F5F7] px-6 py-16 text-center">
          <p className="text-base font-medium text-[#1D1D1F]">No matching products found.</p>
          <p className="mt-2 text-sm text-[#6E6E73]">
            Adjust your category, availability filter, or search keywords.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {pagedProducts.map((product) => (
            <ProductGridItem key={product.id} product={product} apkUrl={apkUrl} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-full border border-[#D2D2D7] px-4 py-1.5 text-xs font-medium text-[#1D1D1F] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-[#6E6E73]">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-full border border-[#D2D2D7] px-4 py-1.5 text-xs font-medium text-[#1D1D1F] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
