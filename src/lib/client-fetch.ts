"use client";

import { useEffect, useState } from "react";

interface CachedResponse {
  data: unknown;
  expiresAt: number;
}

const inflightGets = new Map<string, Promise<unknown>>();
const responseCache = new Map<string, CachedResponse>();
const MAX_CACHE_ENTRIES = 100;

/**
 * Prevents duplicate concurrent GET API calls for identical URLs and optionally
 * serves short-lived fresh responses without redundant network roundtrips.
 */
export async function dedupedGetJson<T>(
  url: string,
  options: { ttlMs?: number; cacheStore?: "default" | "no-store"; timeoutMs?: number } = {}
): Promise<T> {
  const { ttlMs = 15_000, cacheStore = "default", timeoutMs = 8_000 } = options;

  if (ttlMs > 0) {
    const cached = responseCache.get(url);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    if (cached) responseCache.delete(url);
  }

  const existing = inflightGets.get(url);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = fetch(url, {
    cache: cacheStore,
    signal: AbortSignal.timeout(timeoutMs),
  })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} from ${url}`);
      }
      const json = (await res.json()) as T;
      if (ttlMs > 0) {
        if (responseCache.size >= MAX_CACHE_ENTRIES) {
          const oldest = responseCache.keys().next().value;
          if (oldest) responseCache.delete(oldest);
        }
        responseCache.set(url, { data: json, expiresAt: Date.now() + ttlMs });
      }
      return json;
    })
    .finally(() => {
      inflightGets.delete(url);
    });

  inflightGets.set(url, promise);
  return promise;
}

export function invalidateClientCache(urlPrefix = ""): void {
  if (!urlPrefix) {
    responseCache.clear();
    return;
  }
  for (const key of Array.from(responseCache.keys())) {
    if (key.startsWith(urlPrefix)) {
      responseCache.delete(key);
    }
  }
}

export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
