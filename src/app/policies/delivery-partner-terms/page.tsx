import type { Metadata } from "next";
import Link from "next/link";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Delivery Partner Terms",
  description:
    "Delivery Partner onboarding, KYC verification, COD settlement, live tracking, safety, and payouts for Valley Rush.",
};

export default function DeliveryPartnerTermsPage() {
  return (
    <PolicyShell
      title="Delivery Partner Terms"
      intro={
        <p>
          These Delivery Partner Terms (&ldquo;Terms&rdquo;) apply to individuals who register on
          the Valley Rush Delivery app to deliver orders (&ldquo;Delivery Partner&rdquo;,
          &ldquo;you&rdquo;). The app is operated by{" "}
          <span className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</span> (CIN:
          U47912JK2026PTC020102), Near Old Jamia, Bandipora, Baramulla - 193502, Jammu &amp;
          Kashmir, India. By registering and accepting these Terms, you agree to them and to our{" "}
          <Link href="/policies/privacy-policy" className="text-[#0071E3] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">1. Relationship</h2>
        <p className="mt-2">
          You are an independent service provider, not an employee or agent of Valley Rush. You
          choose when to go online and whether to accept a delivery. Nothing in these Terms creates
          employment, partnership or agency.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          2. Eligibility, verification &amp; service area
        </h2>
        <p className="mt-2">
          You must be at least 18 years old, hold a valid driving licence (where required), and have
          valid vehicle registration and insurance. Complete KYC in the app (identity proof, PAN,
          driving licence, vehicle RC, profile photo, and bank/UPI details). You can go online only
          after approval.
        </p>
        <p className="mt-2">
          <span className="font-medium text-[#1D1D1F]">Service area:</span> We currently operate
          only within 20 km of Bandipora Main Market (PIN 193502).
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          3. Accepting and completing deliveries
        </h2>
        <p className="mt-2">
          Accept offered deliveries within the shown timer (or decline with a reason). Share the
          pickup code with the Seller, verify items, follow the route in the app, complete delivery
          with a proof photo, and collect COD payment where due. Never open, tamper with, or
          substitute packages.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">4. Location sharing</h2>
        <p className="mt-2">
          During an active delivery, the app shares your live location with Valley Rush and the
          customer (including in the background with a persistent notification). Location sharing
          stops once you have no active delivery.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Cash on Delivery</h2>
        <p className="mt-2">
          Collect exact COD amounts in cash or via the in-app UPI QR code. Collected cash belongs to
          Valley Rush and must be settled as instructed; shortfalls may be adjusted from earnings.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">6. Earnings and payouts</h2>
        <p className="mt-2">
          You earn the delivery fee shown before accepting, plus announced incentives, settled to
          your verified bank/UPI on the Wallet payout cycle after adjusting COD cash held and
          applicable taxes.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">7. Safety and conduct</h2>
        <p className="mt-2">
          Obey traffic laws, wear a helmet on two-wheelers, never use your phone while riding,
          maintain sobriety, report accidents immediately, and never misuse customer details.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          8. Suspension and deactivation
        </h2>
        <p className="mt-2">
          We may suspend or deactivate accounts for fraud, unsafe behaviour, repeated complaints,
          COD misuse, falsified proofs, or breach of these Terms (with notice and response
          opportunity except in urgent cases).
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">9. Liability &amp; governing law</h2>
        <p className="mt-2">
          You are responsible for your vehicle, fuel, phone, data, and negligence. These Terms are
          governed by Indian law; courts at Srinagar, Jammu and Kashmir have jurisdiction.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">10. Partner support</h2>
        <p className="mt-2">
          Delivery app &rarr; Help &middot; support@valleyrush.shop &middot; 9103284250
        </p>
      </section>
    </PolicyShell>
  );
}
