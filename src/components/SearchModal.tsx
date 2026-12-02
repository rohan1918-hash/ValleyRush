"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Category, Product } from "@/lib/db/types";
import { dedupedGetJson, useDebouncedValue } from "@/lib/client-fetch";
import { useAuth } from "./AuthContext";
import { formatPrice } from "./Formatters";
import { SmartImage } from "./SmartImage";
import { useSearchHistory } from "./useSearchHistory";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const router = useRouter();
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const debouncedQuery = useDebouncedValue(query, 300);

  const saveHistoryEnabled = user ? user.preferences.saveSearchHistory : true;
  const { history, addTerm, clearHistory } = useSearchHistory(saveHistoryEnabled);

  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(focusTimer);
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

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
    if (!open) return;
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
          setProducts(data.products.slice(0, 5));
          setCategories(data.categories.slice(0, 4));
          setSuggestions(data.suggestions);
        }
      } catch {
        // Ignore transient or aborted fetches
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    addTerm(trimmed);
    onClose();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#1D1D1F]/25"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search Valley Rush"
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full border-b border-[#D2D2D7] bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-b border-[#D2D2D7] pb-4"
              >
                <Search className="h-5 w-5 shrink-0 text-[#6E6E73]" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search products, categories, or specifications..."
                  className="w-full bg-transparent text-base text-[#1D1D1F] placeholder-[#6E6E73] focus:outline-none sm:text-lg"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange("")}
                    className="rounded-full p-1 text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                    aria-label="Clear search query"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 text-xs font-medium text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
                >
                  Close
                </button>
              </form>

              <div className="mt-5 max-h-[65vh] overflow-y-auto">
                {!query.trim() ? (
                  <div className="space-y-6">
                    {history.length > 0 && (
                      <div>
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
                            Recent Searches
                          </span>
                          <button
                            type="button"
                            onClick={clearHistory}
                            className="text-xs text-[#0071E3] hover:underline"
                          >
                            Clear
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {history.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => handleQueryChange(term)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-[#E8E8ED]"
                            >
                              <Clock className="h-3 w-3 text-[#6E6E73]" />
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
                        Quick Links
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {[
                          { label: "Browse All Products", href: "/products" },
                          { label: "Explore Categories", href: "/categories" },
                          { label: "Open Full Search Page", href: "/search" },
                          { label: "Valley Rush APK Ordering", href: "/apk" },
                        ].map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={onClose}
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                          >
                            <span>{link.label}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#6E6E73]" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : loading ? (
                  <div className="space-y-3 py-4" aria-label="Loading search results">
                    <div className="h-4 w-28 animate-pulse rounded bg-[#F5F5F7]" />
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="h-10 animate-pulse rounded-lg bg-[#F5F5F7]" />
                      <div className="h-10 animate-pulse rounded-lg bg-[#F5F5F7]" />
                    </div>
                    <div className="h-14 animate-pulse rounded-lg bg-[#F5F5F7]" />
                    <div className="h-14 animate-pulse rounded-lg bg-[#F5F5F7]" />
                  </div>
                ) : products.length === 0 && categories.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm font-medium text-[#1D1D1F]">
                      No matches found for &ldquo;{query}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-[#6E6E73]">
                      Try searching for groceries, medicines, mobiles, laptops, audio, home
                      appliances, or fashion.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {suggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[#6E6E73]">Suggestions:</span>
                        {suggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleQueryChange(s)}
                            className="rounded-full border border-[#D2D2D7] px-3 py-1 text-xs text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}

                    {categories.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
                          Categories
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {categories.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/categories/${cat.slug}`}
                              onClick={() => {
                                addTerm(query);
                                onClose();
                              }}
                              className="flex items-center justify-between rounded-lg bg-[#F5F5F7] px-3.5 py-2.5 text-sm transition-colors hover:bg-[#EBEBF0]"
                            >
                              <span className="font-medium text-[#1D1D1F]">{cat.name}</span>
                              <span className="text-xs text-[#0071E3]">Browse &rarr;</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {products.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
                          Products
                        </p>
                        <div className="divide-y divide-[#D2D2D7]/60">
                          {products.map((prod) => {
                            const priceLabel = formatPrice(
                              prod.price,
                              prod.currency,
                              prod.showPrice
                            );
                            return (
                              <Link
                                key={prod.id}
                                href={`/products/${prod.slug}`}
                                onClick={() => {
                                  addTerm(query);
                                  onClose();
                                }}
                                className="flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-[#F5F5F7]/60"
                              >
                                <div className="flex items-center gap-3.5">
                                  <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-[#F5F5F7]">
                                    <SmartImage
                                      src={prod.imageUrl}
                                      alt={prod.name}
                                      fill
                                      sizes="48px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-[#1D1D1F]">{prod.name}</p>
                                    <p className="text-xs text-[#6E6E73]">{prod.categoryName}</p>
                                  </div>
                                </div>
                                {priceLabel && (
                                  <span className="text-xs font-medium text-[#1D1D1F]">
                                    {priceLabel}
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="border-t border-[#D2D2D7] pt-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          addTerm(query);
                          onClose();
                          router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0071E3] hover:underline"
                      >
                        <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
