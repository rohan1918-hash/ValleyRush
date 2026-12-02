import type { Metadata } from "next";
import Link from "next/link";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Delete Your Account",
  description:
    "How to delete your Valley Rush Customer, Seller, or Delivery Partner account, and statutory data retention disclosures.",
};

export default function AccountDeletionPage() {
  return (
    <PolicyShell
      title="Delete Your Account"
      intro={
        <p>
          You can delete your Valley Rush account at any time. This applies to the Customer,
          Seller, and Delivery Partner apps as well as this website.
        </p>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          1. Delete directly from the app or website
        </h2>
        <p className="mt-2">
          In the Valley Rush app, go to{" "}
          <span className="font-medium text-[#1D1D1F]">
            Account &rarr; Settings &rarr; Delete account
          </span>
          , review what will be removed, confirm with your password, and tap{" "}
          <span className="font-medium text-[#1D1D1F]">Delete my account</span>. Your account closes
          immediately across all devices. If you have a website account, you can also delete it in{" "}
          <Link href="/settings" className="text-[#0071E3] hover:underline">
            Account Settings
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">2. Can&apos;t access the app?</h2>
        <p className="mt-2">
          Email <span className="font-medium text-[#1D1D1F]">support@valleyrush.shop</span> from
          your registered email address (or call{" "}
          <span className="font-medium text-[#1D1D1F]">9103284250</span>) with the subject
          &ldquo;Delete my account&rdquo;. We verify ownership and complete deletion within 7 days.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">3. Before you delete</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>Orders being prepared or delivered must be completed or cancelled first.</li>
          <li>
            Sellers must have no open orders; pending payouts are settled to your registered bank
            before closing.
          </li>
          <li>Delivery Partners must have no active deliveries and must settle any COD cash held.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          4. What we delete and what we keep
        </h2>
        <p className="mt-2">
          <span className="font-medium text-[#1D1D1F]">Deleted or anonymised:</span> your name,
          email, phone number, profile photo, saved addresses, cart, wishlist, notification tokens
          and preferences. Reviews remain visible as &ldquo;Deleted user&rdquo;.
        </p>
        <p className="mt-2">
          <span className="font-medium text-[#1D1D1F]">Kept for legal reasons:</span> order,
          invoice, payment, refund and payout records are retained up to 8 years under tax and
          accounting laws; Seller and Delivery Partner KYC records are retained as required by law,
          never used for marketing, and deleted once retention ends.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Questions</h2>
        <p className="mt-2">
          Contact our Grievance Officer at{" "}
          <span className="font-medium text-[#1D1D1F]">grievance@valleyrush.shop</span>.
        </p>
      </section>
    </PolicyShell>
  );
}
