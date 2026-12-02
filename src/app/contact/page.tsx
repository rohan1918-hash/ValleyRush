import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { fetchSiteSettings } from "@/lib/data";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Valley Rush customer support (9103284250 / support@valleyrush.shop), Grievance Officer (grievance@valleyrush.shop), or registered office in Bandipora.",
};

async function ContactContent() {
  const settings = await fetchSiteSettings();
  const cleanDigits = settings.supportPhone.replace(/[^\d+]/g, "");
  const waDigits = cleanDigits.replace(/^\+/, "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Reveal>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
            Contact Us
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
            Speak with Valley Rush.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">
            Our customer support team is available for product questions, APK ordering assistance,
            and account support.
          </p>
        </div>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Direct Support Channels */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl bg-[#F5F5F7] p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#142B55]">
              Official Customer Support
            </p>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              {settings.supportPhone}
            </p>
            <p className="mt-2 flex items-center gap-2 text-xs text-[#6E6E73]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{settings.supportHours}</span>
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-[#6E6E73]">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{settings.supportEmail}</span>
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={`tel:${cleanDigits}`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0071E3] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {settings.supportPhone}</span>
              </a>

              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-[#D2D2D7] bg-white p-6 text-xs leading-relaxed text-[#6E6E73]">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#1D1D1F]">
              Registered Office &amp; Grievance Officer
            </p>
            <p className="mt-2 font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</p>
            <p className="mt-1">CIN: U47912JK2026PTC020102</p>
            <p>Near Old Jamia, Bandipora, Baramulla - 193502</p>
            <p>Jammu &amp; Kashmir, India</p>
            <p className="mt-3 font-medium text-[#1D1D1F]">Grievance Officer: grievance@valleyrush.shop</p>
            <p className="mt-1">
              In-app fastest support: Account &rarr; Help &amp; Support. Escalations are
              acknowledged within 48 hours.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <h2 className="text-xl font-semibold text-[#1D1D1F]">Send us a message</h2>
          <p className="mt-1.5 mb-6 text-sm text-[#6E6E73]">
            Submitted messages are securely stored and reviewed directly by our authorized team.
          </p>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-20 text-sm text-[#6E6E73]">Loading contact information...</div>}>
      <ContactContent />
    </Suspense>
  );
}
