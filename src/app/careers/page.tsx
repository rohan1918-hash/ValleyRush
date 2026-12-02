import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Bike, CheckCircle2, Clock, Mail, MapPin, MessageCircle, PackageCheck, Phone } from "lucide-react";
import { fetchSiteSettings } from "@/lib/data";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { SmartImage } from "@/components/SmartImage";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join Valley Rush in Bandipora as a Delivery Partner or Picker/Packer. Flexible shifts, honest payouts, and local growth.",
};

const OPEN_ROLES = [
  {
    id: "delivery-partner",
    title: "Delivery Partner",
    subtitle: "Doorstep Delivery · 20 km Bandipora Radius",
    icon: Bike,
    image: "/images/career-delivery-partner.jpg",
    alt: "Valley Rush delivery partner on a clean electric scooter with insulated box",
    description:
      "Deliver fresh groceries, medicines, fashion, and electronics directly to homes within 20 km of Bandipora Main Market.",
    highlights: [
      "Flexible morning, afternoon, or full-day shifts",
      "Transparent weekly payouts plus delivery incentives",
      "Simple partner app navigation & cash/UPI handover flow",
    ],
  },
  {
    id: "picker-packer",
    title: "Picker/Packer",
    subtitle: "In-Store Selection & Care · Quality & Sealing",
    icon: PackageCheck,
    image: "/images/career-picker.jpg",
    alt: "Valley Rush picker and packer selecting fresh items and preparing neat sealed parcels",
    description:
      "Hand-pick every grocery, produce, pharmacy, and retail item from partner shops, verify freshness, and pack orders neatly with tamper-evident seals until rider pickup.",
    highlights: [
      "Work indoors at neighbourhood hubs & partner shops in Bandipora",
      "Verify expiry dates, produce freshness, and item accuracy",
      "Seal chilled, pharmacy, and fragile parcels with secure delivery tags",
    ],
  },
];

async function CareersContent() {
  const settings = await fetchSiteSettings();
  const cleanDigits = settings.supportPhone.replace(/[^\d+]/g, "");
  const waDigits = cleanDigits.replace(/^\+/, "");

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:px-8">
        <Reveal>
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
              Careers at Valley Rush
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
              Deliver Bandipora&apos;s daily essentials with pride.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#6E6E73] sm:text-lg">
              We are hiring dependable local talent across Bandipora Main Market and surrounding
              areas for <span className="font-medium text-[#1D1D1F]">Delivery Partners</span> and{" "}
              <span className="font-medium text-[#1D1D1F]">Picker/Packers</span>.
            </p>
          </div>
        </Reveal>

        {/* Role Cards */}
        <StaggerGrid className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {OPEN_ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <StaggerItem key={role.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#D2D2D7]/80 bg-white">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F5F7]">
                    <SmartImage
                      src={role.image}
                      alt={role.alt}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, 520px"
                      className="object-cover object-[50%_18%]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142B55]">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{role.subtitle}</span>
                    </div>
                    <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                      {role.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73]">
                      {role.description}
                    </p>
                    <ul className="mt-5 space-y-2 border-t border-[#D2D2D7]/70 pt-4 text-xs text-[#1D1D1F]">
                      {role.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0071E3]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 pt-2">
                      <a
                        href="#contact-hiring"
                        className="inline-flex w-full items-center justify-center rounded-full border border-[#D2D2D7] bg-[#F5F5F7] px-5 py-2.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F] hover:bg-white"
                      >
                        Apply via Call / Email
                      </a>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Direct Hiring Contacts Section */}
      <section
        id="contact-hiring"
        className="border-t border-[#D2D2D7] bg-[#F5F5F7] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#142B55]">
                Direct Hiring Contacts
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
                Reach our Bandipora team directly to apply.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
                Call, WhatsApp, or email your name, Bandipora locality, and preferred role (Delivery
                Partner or Picker/Packer). No online form needed. Delivery Partner applicants may
                review our{" "}
                <Link
                  href="/policies/delivery-partner-terms"
                  className="font-medium text-[#0071E3] hover:underline"
                >
                  Delivery Partner Terms
                </Link>
                .
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Call */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#D2D2D7] bg-white p-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142B55]">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Phone Call</span>
                </div>
                <p className="mt-3 text-xl font-semibold tracking-tight text-[#1D1D1F]">
                  {settings.supportPhone}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-[#6E6E73]">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{settings.supportHours}</span>
                </p>
              </div>
              <a
                href={`tel:${cleanDigits}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#0071E3] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0062C4]"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Call Now</span>
              </a>
            </div>

            {/* Email */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#D2D2D7] bg-white p-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142B55]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Email</span>
                </div>
                <p className="mt-3 break-all text-lg font-semibold tracking-tight text-[#1D1D1F]">
                  {settings.supportEmail}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#6E6E73]">
                  Send your name, phone number, area, and whether you are applying as a Delivery
                  Partner or Picker/Packer.
                </p>
              </div>
              <a
                href={`mailto:${settings.supportEmail}?subject=${encodeURIComponent("Valley Rush Careers Inquiry (Delivery Partner / Picker/Packer)")}`}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#0071E3]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send Email</span>
              </a>
            </div>

            {/* WhatsApp & Office */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#D2D2D7] bg-white p-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#142B55]">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp &amp; Hub</span>
                </div>
                <p className="mt-3 text-base font-semibold text-[#1D1D1F]">
                  Valleyrush Hub Private Limited
                </p>
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-[#6E6E73]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Near Old Jamia, Bandipora, Baramulla - 193502, J&amp;K</span>
                </p>
              </div>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-[#D2D2D7] bg-white px-5 py-2.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CareersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 text-sm text-[#6E6E73]">
          Loading careers...
        </div>
      }
    >
      <CareersContent />
    </Suspense>
  );
}
