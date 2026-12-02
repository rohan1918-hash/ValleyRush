import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { fetchSiteSettings } from "@/lib/data";
import { Providers } from "./Providers";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CookieConsentBanner } from "./CookieConsentBanner";
import { SmartImage } from "./SmartImage";

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#D2D2D7] bg-white">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.12em] text-[#1D1D1F]">
          <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-[#D2D2D7] bg-white">
            <SmartImage
              src="/images/valley-rush-logo.png"
              alt="Valley Rush logo"
              fill
              sizes="32px"
              priority
              className="object-contain p-0.5"
            />
          </div>
          <span>VALLEY RUSH</span>
        </div>
      </div>
    </header>
  );
}

async function DynamicChrome({ children }: { children: ReactNode }) {
  await connection();
  const [user, settings] = await Promise.all([getCurrentUser(), fetchSiteSettings()]);

  return (
    <Providers initialUser={user}>
      <Navbar
        bannerText={settings.bannerText}
        bannerEnabled={settings.bannerEnabled}
      />
      <main className="flex-1">{children}</main>
      <Footer supportPhone={settings.supportPhone} />
      <CookieConsentBanner />
    </Providers>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Providers initialUser={null}>
          <HeaderFallback />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      }
    >
      <DynamicChrome>{children}</DynamicChrome>
    </Suspense>
  );
}
