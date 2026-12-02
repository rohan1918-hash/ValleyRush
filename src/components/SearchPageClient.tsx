"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Search, X } from "lucide-react";
import type { Category, Product } from "@/lib/db/types";
import { dedupedGetJson, useDebouncedValue } from "@/lib/client-fetch";
import { ProductGridItem } from "./ProductGridItem";
import { useAuth } from "./AuthContext";
import { SmartImage } from "./SmartImage";
import { useSearchHistory } from "./useSearchHistory";

interface SearchPageClientProps {
  initialQuery: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialSuggestions: string[];
  apkUrl: string;
}

export function SearchPageClient({
  initialQuery,
  initialProducts,
  initialCategories,
  initialSuggestions,
  apkUrl,
}: SearchPageClientProps) {
  const { user } = useAuth();
  const [query, setQuery] = useState(initialQuery);
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [suggestions, setSuggestions] = useState(initialSuggestions);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebouncedValue(query, 300);

  const saveHistoryEnabled = user ? user.preferences.saveSearchHistory : true;
  const { history, addTerm, clearHistory } = useSearchHistory(saveHistoryEnabled);

  const handleQueryChange = (nextValue: string) => {
    setQuery(nextValue);
    if (!nextValue.trim()) {
      setProducts([]);
      setCategories([]);
      setSuggestions([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) return;

    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const data = await dedupedGetJson<{
          products: Product[];
          categories: Category[];
          suggestions: string[];
        }>(`/api/search?q=${encodeURIComponent(trimmed)}`, { ttlMs: 30_000 });
        if (!cancelled) {
          setProducts(data.products);
          setCategories(data.categories);
          setSuggestions(data.suggestions);
        }
      } catch {
        // ignore transient network errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTerm(query);
  };

  return (
    <div>
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6E6E73]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search Valley Rush products, categories, materials, or specs..."
          className="w-full rounded-xl border border-[#D2D2D7] bg-white py-3.5 pl-12 pr-12 text-base text-[#1D1D1F] placeholder-[#6E6E73] focus:border-[#0071E3] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {history.length > 0 && !query.trim() && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
              Recent Searches
            </span>
            <button
              type="button"
              onClick={clearHistory}
              className="text-xs text-[#0071E3] hover:underline"
            >
              Clear history
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {history.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQueryChange(term)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-[#E8E8ED]"
              >
                <Clock className="h-3 w-3 text-[#6E6E73]" />
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {!query.trim() ? (
        <div className="mt-10 rounded-xl bg-[#F5F5F7] p-8 sm:p-10">
          <p className="text-sm font-medium text-[#1D1D1F]">Popular keywords</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["Smartwatch", "Earbuds", "Mangoes", "Handbag", "Laptop", "Medicines", "Groceries", "Appliances"].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => handleQueryChange(kw)}
                className="rounded-full border border-[#D2D2D7] bg-white px-4 py-1.5 text-xs font-medium text-[#1D1D1F] hover:border-[#1D1D1F]"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      ) : loading ? (
        <p className="mt-10 text-sm text-[#6E6E73]">Searching catalog...</p>
      ) : products.length === 0 && categories.length === 0 ? (
        <div className="mt-10 rounded-xl bg-[#F5F5F7] px-6 py-16 text-center">
          <p className="text-base font-medium text-[#1D1D1F]">
            No results found for &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="mt-2 text-sm text-[#6E6E73]">
            Check spelling or browse our full product and category collections.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link
              href="/products"
              className="rounded-full bg-[#0071E3] px-5 py-2 text-xs font-medium text-white"
            >
              All Products
            </Link>
            <Link
              href="/categories"
              className="rounded-full border border-[#D2D2D7] bg-white px-5 py-2 text-xs font-medium text-[#1D1D1F]"
            >
              All Categories
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#6E6E73]">Related suggestions:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleQueryChange(s)}
                  className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs text-[#1D1D1F] hover:border-[#1D1D1F]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {categories.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                Categories ({categories.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="flex items-center gap-4 rounded-xl border border-[#D2D2D7] p-3 transition-colors hover:bg-[#F5F5F7]"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F7]">
                      <SmartImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#1D1D1F]">{cat.name}</p>
                      <p className="text-xs text-[#0071E3]">Available in Valley Rush app &rarr;</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {products.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                Products ({products.length})
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductGridItem key={product.id} product={product} apkUrl={apkUrl} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
