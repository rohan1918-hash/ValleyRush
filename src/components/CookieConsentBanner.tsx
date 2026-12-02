"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

const CONSENT_KEY = "vr_cookie_consent";
const CONSENT_EVENT = "vr-cookie-consent-change";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function getConsentSnapshot(): string {
  try {
    return window.localStorage.getItem(CONSENT_KEY) || "";
  } catch {
    return "";
  }
}

function getServerSnapshot(): string {
  // Always return "loading" during SSR and hydration so the banner never mismatches server HTML.
  return "ssr";
}

export function CookieConsentBanner() {
  const consent = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getServerSnapshot);

  if (consent === "ssr" || consent === "essential" || consent === "all") {
    return null;
  }

  const saveChoice = (value: "essential" | "all") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
      if (value === "essential") {
        window.localStorage.removeItem("vr_recent_searches");
      }
      document.cookie = `${CONSENT_KEY}=${value}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore storage restriction
    }
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-4 z-50 mx-auto max-w-4xl px-4 sm:px-6"
    >
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D2D2D7] bg-white p-5 sm:flex-row sm:items-center">
        <div className="max-w-xl text-xs leading-relaxed text-[#6E6E73]">
          <p className="font-semibold text-[#1D1D1F]">Cookies &amp; Privacy</p>
          <p className="mt-1">
            Valley Rush uses only strictly necessary session cookies for login security and optional
            local storage for recent searches—zero ad or tracking cookies. Read our{" "}
            <Link href="/policies/cookie-policy" className="font-medium text-[#0071E3] hover:underline">
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href="/policies/privacy-policy" className="font-medium text-[#0071E3] hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => saveChoice("essential")}
            className="rounded-full border border-[#D2D2D7] bg-white px-4 py-2 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice("all")}
            className="rounded-full bg-[#0071E3] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0062C4]"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}
