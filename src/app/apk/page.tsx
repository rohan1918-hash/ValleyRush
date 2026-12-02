import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Phone, ShieldCheck, Smartphone } from "lucide-react";
import { fetchProductBySlug, fetchSiteSettings } from "@/lib/data";
import { SmartImage } from "@/components/SmartImage";

export const metadata: Metadata = {
  title: "Official Valley Rush APK",
  description:
    "Continue through the official Valley Rush APK to place your order.",
};

async function ApkHandoffContent({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const resolved = await searchParams;
  const [settings, selectedProduct] = await Promise.all([
    fetchSiteSettings(),
    resolved.product ? fetchProductBySlug(resolved.product) : Promise.resolve(null),
  ]);

  const hasApkUrl = settings.apkUrl.trim().length > 0;
  const cleanDigits = settings.supportPhone.replace(/[^\d+]/g, "");

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] p-8 sm:p-12">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-[#D2D2D7] bg-white">
            <SmartImage
              src="/images/valley-rush-logo.png"
              alt="Valley Rush app icon"
              fill
              sizes="40px"
              className="object-contain p-0.5"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#142B55]">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>Official Ordering Channel</span>
          </div>
        </div>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
          To complete your order, please continue through the official Valley Rush APK.
        </h1>

        {selectedProduct && (
          <div className="mt-6 flex items-center gap-4 rounded-xl border border-[#D2D2D7] bg-white p-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F7]">
              <SmartImage
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-xs text-[#6E6E73]">Selected product</p>
              <p className="text-sm font-semibold text-[#1D1D1F]">{selectedProduct.name}</p>
              <Link
                href={`/products/${selectedProduct.slug}`}
                className="text-xs font-medium text-[#0071E3] hover:underline"
              >
                Back to product details
              </Link>
            </div>
          </div>
        )}

        <div className="mt-8">
          {hasApkUrl ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0071E3]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  Official APK link active
                  {settings.apkVersion ? ` — ${settings.apkVersion}` : ""}
                </span>
              </div>

              <div>
                <a
                  href={settings.apkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#0071E3] px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#0062C4]"
                >
                  <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>OPEN VALLEY RUSH APK</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <ul className="grid grid-cols-1 gap-2 border-t border-[#D2D2D7] pt-5 text-xs text-[#6E6E73] sm:grid-cols-2">
                <li>Delivers within 20 km of Bandipora Main Market (₹20 base / ₹100 min order)</li>
                <li>UPI, cards, net banking, wallets (Cashfree) or cash on delivery</li>
                <li>Cancel free until out for delivery &middot; live map tracking</li>
                <li>3-day returns for damaged, wrong, or missing items</li>
              </ul>
            </div>
          ) : (
            <div className="rounded-xl border border-[#D2D2D7] bg-white p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#635BFF]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#1D1D1F]">
                    Official APK link awaiting publication
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
                    The Valley Rush administrator has not published the direct APK distribution URL
                    yet. Once configured in the admin console, the{" "}
                    <span className="font-medium text-[#1D1D1F]">OPEN VALLEY RUSH APK</span> button
                    will connect directly to the official package.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href={`tel:${cleanDigits}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1D1D1F] px-5 py-2 text-xs font-medium text-white hover:bg-[#0071E3]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call Support {settings.supportPhone}</span>
                    </a>
                    <Link
                      href="/contact"
                      className="inline-flex items-center rounded-full border border-[#D2D2D7] px-5 py-2 text-xs font-medium text-[#1D1D1F] hover:border-[#1D1D1F]"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {settings.apkNotes && (
            <p className="mt-6 text-xs leading-relaxed text-[#6E6E73]">{settings.apkNotes}</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6E6E73]">
        <Link href="/support#apk-guide" className="font-medium text-[#0071E3] hover:underline">
          Read the Android APK Installation Guide &rarr;
        </Link>
        <Link href="/products" className="hover:text-[#1D1D1F]">
          Continue browsing products
        </Link>
      </div>
    </div>
  );
}

export default function ApkPage(props: {
  searchParams: Promise<{ product?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-20 text-sm text-[#6E6E73]">Loading...</div>}>
      <ApkHandoffContent searchParams={props.searchParams} />
    </Suspense>
  );
}
