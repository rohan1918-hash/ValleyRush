import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Policies & Legal",
  description:
    "Official policies, legal disclosures, grievance redressal, and account deletion information for Valley Rush (Valleyrush Hub Private Limited).",
};

const POLICY_LINKS = [
  {
    href: "/policies/terms-of-use",
    title: "Terms of Use",
    summary: "Marketplace terms, orders, payments, Legal Metrology, conduct, and governing law.",
  },
  {
    href: "/policies/privacy-policy",
    title: "Privacy Policy",
    summary: "DPDP Act 2023 data practices, retention schedules, security controls, and user rights.",
  },
  {
    href: "/policies/refund-policy",
    title: "Cancellation, Returns & Refund Policy",
    summary: "Free cancellation before dispatch, 3-day return rules, and refund timelines.",
  },
  {
    href: "/policies/shipping-policy",
    title: "Shipping & Delivery Policy",
    summary: "Bandipora 20 km service zone, 15 km shop delivery range, fees, and failed delivery terms.",
  },
  {
    href: "/policies/seller-terms",
    title: "Seller Agreement",
    summary: "Terms for shops selling on Valley Rush: verification, listings, orders, fees and payouts.",
  },
  {
    href: "/policies/delivery-partner-terms",
    title: "Delivery Partner Terms",
    summary: "Verification, COD handling, payouts, location sharing, and safety standards for riders.",
  },
  {
    href: "/policies/grievance-redressal",
    title: "Grievance Redressal",
    summary: "Support escalation, Grievance Officer details, 48-hour acknowledgement, and consumer portals.",
  },
  {
    href: "/policies/account-deletion",
    title: "Account Deletion",
    summary: "Steps to delete your Customer, Seller, or Delivery Partner account and statutory retention.",
  },
  {
    href: "/policies/cookie-policy",
    title: "Cookie Policy",
    summary: "Minimal session cookies and local browser storage used on this website.",
  },
];

export default function PoliciesIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E6E73]">
        Valleyrush Hub Private Limited
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1D1D1F]">
        Policies &amp; Legal
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
        CIN: U47912JK2026PTC020102 &middot; Near Old Jamia, Bandipora, Baramulla - 193502, Jammu &amp;
        Kashmir, India
      </p>

      <div className="mt-10 divide-y divide-[#D2D2D7] border-y border-[#D2D2D7]">
        {POLICY_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center justify-between gap-6 py-5 transition-colors hover:bg-[#F5F5F7]/60 sm:px-3"
          >
            <div>
              <h2 className="text-base font-medium text-[#1D1D1F] group-hover:text-[#0071E3]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs text-[#6E6E73]">{item.summary}</p>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[#6E6E73] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0071E3]"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
