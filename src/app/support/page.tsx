import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { MessageCircle, Phone, Smartphone, UserCheck, Wrench } from "lucide-react";
import { fetchSiteSettings } from "@/lib/data";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";
import { ApkActionButton } from "@/components/ApkActionButton";
import { ChargesAndPayments } from "@/components/ChargesAndPayments";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Help & Support",
  description:
    "Frequently asked questions, Valley Rush APK installation guide, ordering instructions, and customer support.",
};

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Where does Valley Rush currently deliver?",
    answer:
      "We currently deliver within 20 km of Bandipora Main Market, Jammu and Kashmir. Open the Valley Rush app and pin your address on the map to confirm live delivery availability before shopping.",
  },
  {
    question: "What can I discover and order on Valley Rush?",
    answer:
      "Browse Groceries & Daily Essentials, Pharmacy & Medicines, Mobiles & Accessories, Laptops & Audio/Video, Fashion & Footwear, and Home Appliances from verified local shops in Bandipora.",
  },
  {
    question: "How do payment and delivery security work?",
    answer:
      "You can pay by UPI, cards, net banking, wallets (processed securely online by Cashfree Payments), or cash on delivery. Every order is protected by a secure delivery code with live map tracking along the way.",
  },
  {
    question: "What are the delivery charges and return policy?",
    answer:
      "Delivery is ₹20 per order (including the first 2 km) and ₹10 per km beyond that, up to 15 km from the shop (minimum order ₹100). Cancel free of charge until out for delivery, or request a return within 3 days of delivery for damaged, wrong, or missing items.",
  },
  {
    question: "How can I reach customer support or escalate a grievance?",
    answer:
      "Fastest support is inside the Valley Rush app (Account → Help & Support). You can also call or WhatsApp 9103284250 (9:00 AM – 9:00 PM, all days), email support@valleyrush.shop, or escalate to grievance@valleyrush.shop.",
  },
];

async function SupportContent() {
  const settings = await fetchSiteSettings();
  const cleanDigits = settings.supportPhone.replace(/[^\d+]/g, "");
  const waDigits = cleanDigits.replace(/^\+/, "");

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Reveal>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
            Customer Care
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
            Help & Support
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">
            Guidance on discovering products, installing the official Valley Rush APK, managing
            your account, and connecting with our support team.
          </p>
        </div>
      </Reveal>

      {/* Ordering Instructions */}
      <section className="mt-14 border-t border-[#D2D2D7] pt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
          Ordering Instructions
        </h2>
        <p className="mt-2 text-sm text-[#6E6E73]">
          To complete your order, please continue through the official Valley Rush APK.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              step: "01",
              title: "Sign Up in App",
              body: "Open the Valley Rush app and sign up with your email and mobile number.",
            },
            {
              step: "02",
              title: "Pin Bandipora Address",
              body: "Add your address within 20 km of Bandipora Main Market and pin it on the map.",
            },
            {
              step: "03",
              title: "Choose Seller & Cart",
              body: "Compare local shops, review MRP, discounts, and exact delivery fees upfront with no hidden charges.",
            },
            {
              step: "04",
              title: "Track on Map",
              body: "The shop packs your order and our delivery partner brings it to your door.",
            },
            {
              step: "05",
              title: "Pay & Share Code",
              body: "Pay in cash or by UPI on delivery and share your secure delivery code.",
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl bg-[#F5F5F7] p-6">
              <span className="text-xs font-semibold tracking-wider text-[#0071E3]">
                STEP {item.step}
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#1D1D1F]">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6E6E73]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Charges & Payments */}
      <section className="mt-16 border-t border-[#D2D2D7] pt-12">
        <ChargesAndPayments compact />
      </section>

      {/* APK Installation Guide */}
      <section id="apk-guide" className="mt-16 scroll-mt-20 border-t border-[#D2D2D7] pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142B55]">
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Android Guide</span>
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              APK Installation Guide
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
              Follow these steps on your Android device once the official package link is ready.
            </p>
            <div className="mt-6">
              <ApkActionButton apkUrl={settings.apkUrl} variant="primary" />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {[
              {
                title: "1. Access the Official Link",
                desc: "Use the OPEN VALLEY RUSH APK button on our website to open the official distribution link provided by our team.",
              },
              {
                title: "2. Download the Package",
                desc: "Save the Valley Rush .apk file onto your Android smartphone or tablet.",
              },
              {
                title: "3. Allow Installation Permission",
                desc: "If prompted by Android, tap Settings and enable 'Allow from this source' for your browser so the official installer can run.",
              },
              {
                title: "4. Install and Sign In",
                desc: "Tap Install, open Valley Rush from your home screen, and place your order directly inside the app.",
              },
            ].map((step) => (
              <div key={step.title} className="rounded-xl border border-[#D2D2D7] p-5">
                <h3 className="text-sm font-semibold text-[#1D1D1F]">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="mt-16 border-t border-[#D2D2D7] pt-12">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight text-[#1D1D1F]">
          Frequently Asked Questions
        </h2>
        <FaqAccordion items={FAQ_ITEMS} />
      </section>

      {/* Account Assistance & Technical Support */}
      <section className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-xl bg-[#F5F5F7] p-7">
          <UserCheck className="h-5 w-5 text-[#142B55]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-semibold text-[#1D1D1F]">Account Assistance</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
            Need to update your profile, change your password, verify your email, or manage privacy
            settings?
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium">
            <Link href="/settings" className="text-[#0071E3] hover:underline">
              Account Settings &rarr;
            </Link>
            <Link href="/forgot-password" className="text-[#1D1D1F] hover:underline">
              Reset Password &rarr;
            </Link>
          </div>
        </div>

        <div className="rounded-xl bg-[#F5F5F7] p-7">
          <Wrench className="h-5 w-5 text-[#142B55]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-semibold text-[#1D1D1F]">Technical Support</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
            Experiencing issues opening the APK, browsing products, or reaching support? Speak
            directly with our team.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium">
            <a
              href={`tel:${cleanDigits}`}
              className="inline-flex items-center gap-1.5 text-[#0071E3] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              {settings.supportPhone}
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#1D1D1F] hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Support
            </a>
            <Link href="/contact" className="text-[#1D1D1F] hover:underline">
              Send Message &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-20 text-sm text-[#6E6E73]">Loading support...</div>}>
      <SupportContent />
    </Suspense>
  );
}
