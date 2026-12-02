import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/MotionPrimitives";
import { SmartImage } from "@/components/SmartImage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Valley Rush — Shop More · Live Better. Owned and operated by Valleyrush Hub Private Limited (CIN: U47912JK2026PTC020102), Bandipora, Jammu & Kashmir.",
};

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Editorial Header */}
      <section className="mx-auto max-w-5xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:px-8">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">
            About Valley Rush
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
            Your local Bandipora market, without the hassle.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#6E6E73] sm:text-lg">
            Built by Valleyrush Hub Private Limited, Valley Rush connects households within 20 km
            of Bandipora Main Market directly with neighbourhood shops they already know and trust.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative mt-12 aspect-[16/9] max-h-[480px] w-full overflow-hidden rounded-xl bg-[#F5F5F7]">
            <SmartImage
              src="/images/about-editorial.jpg"
              alt="Valley Rush architectural design gallery"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        </Reveal>
      </section>

      {/* Editorial Sections */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="divide-y divide-[#D2D2D7]">
          {[
            {
              label: "Who We Are",
              heading: "Valley Rush — Shop More · Live Better.",
              body: "Owned and operated by Valleyrush Hub Private Limited (CIN: U47912JK2026PTC020102), registered near Old Jamia, Bandipora, Baramulla - 193502, Jammu & Kashmir, India. Every partner shop is verified with KYC before selling.",
            },
            {
              label: "Best Prices",
              heading: "Honest prices upfront. Pay online or on delivery.",
              body: "Sellers compete on price, and you always see MRP, the selling price, and every delivery fee before you pay. Pay securely online via Cashfree Payments (UPI, cards, net banking, wallets) or pay in cash/UPI on arrival.",
            },
            {
              label: "Fast Local Delivery",
              heading: "Delivery to your exact map pin, with live tracking.",
              body: "Delivery partners pick up from the shop and deliver within 20 km of Bandipora Main Market (PIN 193502) with live map tracking, free cancellation until dispatch, and 3-day returns for damaged, wrong, or missing items.",
            },
            {
              label: "For Sellers & Partners",
              heading: "Grow locally with the Seller or Delivery app.",
              body: "Local merchants can reach Bandipora customers on the Valley Rush Seller app, and riders can earn on their schedule via the Delivery Partner app. Write to support@valleyrush.shop to get started.",
            },
            {
              label: "Support & Compliance",
              heading: "Support from Bandipora, 9:00 AM – 9:00 PM, all days.",
              body: "Need help? Use Account → Help & Support in the app, call or WhatsApp 9103284250, email support@valleyrush.shop, or view our Policies & Grievance Redressal mechanism.",
            },
          ].map((sec) => (
            <Reveal key={sec.label}>
              <div className="grid grid-cols-1 gap-6 py-12 md:grid-cols-12">
                <div className="md:col-span-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#635BFF]">
                    {sec.label}
                  </p>
                </div>
                <div className="md:col-span-8">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                    {sec.heading}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">{sec.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-[#D2D2D7] bg-[#F5F5F7] py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              Ready to explore the collection?
            </h2>
            <p className="mt-1 text-sm text-[#6E6E73]">
              Browse our latest releases or reach out to our team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
            >
              Explore Products
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-[#D2D2D7] bg-white px-6 py-2.5 text-sm font-medium text-[#1D1D1F] hover:border-[#1D1D1F]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
