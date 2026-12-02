"use client";

import { useCallback, useSyncExternalStore } from "react";

const HISTORY_KEY = "vr_recent_searches";
const EMPTY_LIST: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_LIST;
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === HISTORY_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_LIST;
    } else {
      const parsed = JSON.parse(raw);
      cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_LIST;
    }
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_LIST;
}

function isConsentAllowed(): boolean {
  try {
    return localStorage.getItem("vr_cookie_consent") !== "essential";
  } catch {
    return true;
  }
}

export function useSearchHistory(enabled: boolean) {
  const effectiveEnabled = enabled && isConsentAllowed();
  const rawHistory = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const history = effectiveEnabled ? rawHistory : EMPTY_LIST;

  const addTerm = useCallback(
    (term: string) => {
      if (!effectiveEnabled || !term.trim()) return;
      try {
        const current = getSnapshot();
        const next = [term.trim(), ...current.filter((h) => h !== term.trim())].slice(0, 8);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        listeners.forEach((fn) => fn());
      } catch {
        // ignore storage errors
      }
    },
    [effectiveEnabled]
  );

  const clearHistory = useCallback(() => {
    try {
      localStorage.removeItem(HISTORY_KEY);
      cachedRaw = null;
      cachedParsed = EMPTY_LIST;
      listeners.forEach((fn) => fn());
    } catch {
      // ignore
    }
  }, []);

  return { history, addTerm, clearHistory };
}
