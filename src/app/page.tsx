import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchCategories, fetchProducts, fetchSiteSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/env";
import { ApkActionButton } from "@/components/ApkActionButton";
import { ChargesAndPayments } from "@/components/ChargesAndPayments";
import { HeroFade, Reveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { ProductGridItem } from "@/components/ProductGridItem";
import { SmartImage } from "@/components/SmartImage";

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <div className="mx-auto h-12 w-72 rounded bg-[#F5F5F7]" />
        <div className="mx-auto h-5 w-96 max-w-full rounded bg-[#F5F5F7]" />
      </div>
      <div className="mt-14 aspect-[16/9] w-full rounded-xl bg-[#F5F5F7]" />
    </div>
  );
}

async function HomeContent() {
  const [settings, allProducts, categories] = await Promise.all([
    fetchSiteSettings(),
    fetchProducts(),
    fetchCategories(),
  ]);

  const featuredProducts = allProducts.filter((product) => product.featured);
  const showcaseProducts =
    featuredProducts.length > 0 ? featuredProducts.slice(0, 6) : allProducts.slice(0, 6);

  const siteUrl = getSiteUrl();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VALLEY RUSH",
    url: siteUrl,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: settings.supportPhone,
      contactType: "customer service",
    },
  };

  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Hero Section */}
      <section className="bg-white pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <HeroFade>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">
                Valley Rush
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-6xl">
                {settings.heroTitle}
              </h1>
            </HeroFade>

            <HeroFade delay={0.1}>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-xl">
                Browse groceries, medicines, fashion, electronics, and home appliances from
                neighbourhood shops around Bandipora.
              </p>
            </HeroFade>

            <HeroFade delay={0.18}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-full bg-[#0071E3] px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
                >
                  Explore Products
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center justify-center rounded-full border border-[#D2D2D7] bg-white px-7 py-3 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
                >
                  Explore Categories
                </Link>
              </div>
            </HeroFade>
          </div>

          <HeroFade delay={0.25}>
            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  src: "/images/cat-groceries.jpg",
                  alt: "Fresh groceries and produce",
                  label: "Groceries & Produce",
                  href: "/categories/groceries-daily-essentials",
                },
                {
                  src: "/images/cat-medicines.jpg",
                  alt: "Pharmacy medicines and vitamins",
                  label: "Pharmacy & Medicines",
                  href: "/categories/pharmacy-medicines",
                },
                {
                  src: "/images/cat-mobiles.jpg",
                  alt: "Mobiles and smartwatches",
                  label: "Mobiles & Tech",
                  href: "/categories/mobiles-accessories",
                },
                {
                  src: "/images/cat-fashion.jpg",
                  alt: "Fashion and apparel",
                  label: "Fashion & Footwear",
                  href: "/categories/fashion-footwear",
                },
              ].map((tile) => (
                <Link key={tile.href} href={tile.href} className="group block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F5F5F7]">
                    <SmartImage
                      src={tile.src}
                      alt={tile.alt}
                      fill
                      loading={tile.src === "/images/cat-groceries.jpg" ? "eager" : "lazy"}
                      sizes="(max-width: 1024px) 50vw, 280px"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2.5 text-center text-xs font-medium text-[#6E6E73] transition-colors group-hover:text-[#1D1D1F]">
                    {tile.label}
                  </p>
                </Link>
              ))}
            </div>
          </HeroFade>
        </div>
      </section>

      {/* Featured Products OR App Highlights when catalog is synced live */}
      <section className="border-t border-[#D2D2D7]/70 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {showcaseProducts.length > 0 ? (
            <>
              <Reveal>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
                      Featured Highlights
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                      Everyday favourites around Bandipora.
                    </h2>
                  </div>
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071E3] transition-colors hover:text-[#142B55]"
                  >
                    <span>View all products</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>

              <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {showcaseProducts.map((product) => (
                  <StaggerItem key={product.id}>
                    <ProductGridItem product={product} apkUrl={settings.apkUrl} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </>
          ) : (
            <>
              <Reveal>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
                      Built for Bandipora
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                      Neighbourhood shops, one honest app.
                    </h2>
                  </div>
                  <Link
                    href="/apk"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071E3] transition-colors hover:text-[#142B55]"
                  >
                    <span>Get the Valley Rush App</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>

              <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    eyebrow: "Your Choice, Your Seller",
                    title: "Compare prices & ratings locally",
                    body: "See nearby shops side by side with clear MRP, discounts, and delivery fees upfront — no hidden fees.",
                  },
                  {
                    eyebrow: "Every Step Easy to Follow",
                    title: "Track orders live on a map",
                    body: "Follow your order from confirmation and packing to your doorstep, with a secure delivery code at handover.",
                  },
                  {
                    eyebrow: "Flexible Payments & Returns",
                    title: "Pay online or on delivery",
                    body: "Pay by UPI, cards, net banking, wallets, or cash on delivery — with returns within 3 days for damaged, wrong, or missing items.",
                  },
                ].map((pillar) => (
                  <StaggerItem key={pillar.title}>
                    <div className="h-full rounded-2xl border border-[#D2D2D7]/80 bg-[#F5F5F7] p-7">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#142B55]">
                        {pillar.eyebrow}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#1D1D1F]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73]">
                        {pillar.body}
                      </p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="border-t border-[#D2D2D7]/70 bg-[#F5F5F7] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6E73]">
                  Categories
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                  Shop every department.
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071E3] transition-colors hover:text-[#142B55]"
              >
                <span>All categories</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <StaggerGrid className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <StaggerItem key={category.id}>
                <Link
                  href={`/categories/${category.slug}`}
                  className="group block"
                >
                  <div className="relative overflow-hidden rounded-xl bg-white aspect-[4/3]">
                    <SmartImage
                      src={category.imageUrl}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4">
                    <h3 className="text-lg font-medium tracking-tight text-[#1D1D1F] transition-colors group-hover:text-[#0071E3]">
                      {category.name}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
                    {category.description}
                  </p>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Brand Introduction */}
      <section className="border-t border-[#D2D2D7]/70 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#635BFF]">
                  Our Philosophy
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl">
                  {settings.brandIntroTitle}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#6E6E73]">
                  {settings.brandIntroBody}
                </p>
                <div className="mt-7">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0071E3] transition-colors hover:text-[#142B55]"
                  >
                    <span>Read about Valley Rush</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-xl bg-[#F5F5F7] aspect-[16/10]">
                  <SmartImage
                    src="/images/about-editorial.jpg"
                    alt="Valley Rush design philosophy studio"
                    fill
                    sizes="(max-width: 1024px) 100vw, 576px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Charges & Payments */}
      <section className="border-t border-[#D2D2D7]/70 bg-[#F5F5F7] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <ChargesAndPayments />
          </Reveal>
        </div>
      </section>

      {/* Ordering Announcement */}
      <section className="border-t border-[#D2D2D7]/70 bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#142B55]">
              Ordering Through APK
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
              {settings.orderingAnnouncement}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6E6E73]">
              Compare local sellers, check real MRP and discounts, pin your delivery spot within 20
              km of Bandipora Main Market, and pay by cash or UPI when your order arrives.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <ApkActionButton apkUrl={settings.apkUrl} variant="primary" />
              <Link
                href="/support#apk-guide"
                className="inline-flex items-center justify-center rounded-full border border-[#D2D2D7] bg-white px-6 py-3 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
              >
                APK Installation Guide
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
