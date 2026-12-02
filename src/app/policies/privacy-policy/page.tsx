import type { Metadata } from "next";
import Link from "next/link";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "DPDP Act 2023 compliant Privacy Policy for Valley Rush (Valleyrush Hub Private Limited).",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Privacy Policy"
      intro={
        <>
          <p>
            This Privacy Policy explains how{" "}
            <span className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</span>{" "}
            (&ldquo;Valley Rush&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, shares
            and protects personal data when you use the Valley Rush website, customer app, seller
            app and delivery partner app (the &ldquo;Platform&rdquo;).
          </p>
          <p className="mt-3">
            We process personal data in accordance with the Digital Personal Data Protection Act,
            2023 (&ldquo;DPDP Act&rdquo;), the Information Technology Act, 2000 and the Information
            Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or
            Information) Rules, 2011. For the DPDP Act, Valleyrush Hub Private Limited is the Data
            Fiduciary.
          </p>
        </>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">1. Data we collect</h2>
        <p className="mt-2 font-medium text-[#1D1D1F]">Information you give us</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            Account details: name, mobile number, email address, password (stored only as a one-way
            hash) and profile photo. On this discovery website, only full name, email, and
            password are required to create an account (support callback phone is optional).
          </li>
          <li>
            Delivery addresses in the app, including the map pin you place, landmarks and delivery
            phone number.
          </li>
          <li>Orders, cancellations, returns, reviews and messages sent to Help &amp; Support.</li>
          <li>
            Sellers: business and owner details, PAN, GSTIN, FSSAI licence number, shop address and
            location, bank account/IFSC or UPI ID, and KYC documents.
          </li>
          <li>
            Delivery partners: identity details (Aadhaar and PAN numbers/images), driving licence,
            vehicle registration, bank or UPI details, profile photo and delivery proof photos.
          </li>
        </ul>

        <p className="mt-4 font-medium text-[#1D1D1F]">Information collected automatically</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Device model, OS, app version, language, IP address and crash diagnostics.</li>
          <li>
            Location (in the app): customer delivery pin (only while using the app); delivery
            partner continuous location during an active delivery (including background, shown via a
            persistent notification).
          </li>
          <li>
            Website cookies &amp; local storage: strictly minimal auth session cookie and optional
            search history (zero third-party advertising trackers; see our{" "}
            <Link href="/policies/cookie-policy" className="text-[#0071E3] hover:underline">
              Cookie Policy
            </Link>
            ).
          </li>
        </ul>

        <p className="mt-4 font-medium text-[#1D1D1F]">Information from payment partners</p>
        <p className="mt-1.5">
          Payment status, transaction reference and payment method type from our payment partner. We
          never receive or store your full card number, CVV, net-banking password or UPI PIN.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">2. Why we use your data</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D2D2D7]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D2D2D7] bg-[#F5F5F7] text-[#1D1D1F]">
              <tr>
                <th className="px-4 py-3 font-semibold">Purpose</th>
                <th className="px-4 py-3 font-semibold">Data used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2D2D7]">
              <tr>
                <td className="px-4 py-2.5">Create and secure your account, verify with OTP</td>
                <td className="px-4 py-2.5">Account details, device data</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Take, process, deliver and support your orders</td>
                <td className="px-4 py-2.5">Account, address, location, order data</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Process payments, refunds and seller payouts</td>
                <td className="px-4 py-2.5">Order data, payment references, seller bank details</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Verify sellers and delivery partners (KYC)</td>
                <td className="px-4 py-2.5">Seller and partner KYC data</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Live order tracking, routes and delivery fees</td>
                <td className="px-4 py-2.5">Partner, shop and delivery pin locations</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Comply with tax, accounting and consumer laws</td>
                <td className="px-4 py-2.5">Order, invoice and KYC records</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          We process your data based on consent, contract performance, or legitimate uses under
          Section 7 of the DPDP Act. We do not sell your personal data.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">3. Who we share data with</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            <span className="font-medium text-[#1D1D1F]">Sellers:</span> your name, ordered items
            and order notes (never full payment details).
          </li>
          <li>
            <span className="font-medium text-[#1D1D1F]">Delivery partners:</span> your name,
            address, map pin and contact number during delivery.
          </li>
          <li>
            <span className="font-medium text-[#1D1D1F]">Service providers:</span> Cashfree
            Payments (payments, refunds and payouts), Amazon Web Services (hosting and storage in
            India/Asia-Pacific), Mapbox (maps and routes), Google Firebase (push notifications), and
            our email and SMS providers.
          </li>
          <li>
            <span className="font-medium text-[#1D1D1F]">Authorities:</span> where required by law
            or court order.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">4. How long we keep data</h2>
        <p className="mt-2">
          Order, invoice and payment records are retained for up to 8 years for tax and accounting
          laws; Seller and Delivery Partner KYC records for the relationship duration plus up to 5
          years; delivery location history up to 180 days. When you delete your account, we erase or
          anonymise personal data except records required by law.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Security</h2>
        <p className="mt-2">
          We protect data with HTTPS/TLS encryption, hashed passwords, role-restricted access
          controls, private storage for KYC documents using short-lived links, and audit logging.
          If a personal data breach occurs, we will notify affected users and the Data Protection
          Board of India as required by law.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">6. Your rights</h2>
        <p className="mt-2">
          Under the DPDP Act you may access your data summary, correct inaccurate details, erase
          your account (see{" "}
          <Link href="/policies/account-deletion" className="text-[#0071E3] hover:underline">
            Account Deletion
          </Link>{" "}
          or website{" "}
          <Link href="/settings" className="text-[#0071E3] hover:underline">
            Account Settings
          </Link>
          ), withdraw consent, nominate a representative, or write to{" "}
          <span className="font-medium text-[#1D1D1F]">grievance@valleyrush.shop</span>.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">7. Children</h2>
        <p className="mt-2">
          The Platform is not directed at children under 18. If a child has provided personal data
          without verifiable parental consent, contact us and we will delete it.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">8. Permissions on your phone</h2>
        <p className="mt-2">
          The mobile app requests Location (delivery pin / active partner tracking), Camera and
          photos (KYC, profile photo, delivery proof), Notifications (order updates), and Phone
          (calling customers/sellers/partners). You can revoke permissions anytime in device
          settings.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          9. Changes &amp; Grievance Officer
        </h2>
        <p className="mt-2">
          Grievance Officer, Valleyrush Hub Private Limited, Near Old Jamia, Bandipora, Baramulla -
          193502, Jammu &amp; Kashmir, India &middot; Email:{" "}
          <span className="font-medium text-[#1D1D1F]">grievance@valleyrush.shop</span>. We
          acknowledge complaints within 48 hours and resolve them within one month.
        </p>
      </section>
    </PolicyShell>
  );
}
