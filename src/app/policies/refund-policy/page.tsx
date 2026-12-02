import type { Metadata } from "next";
import Link from "next/link";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Cancellation, Returns & Refund Policy",
  description:
    "How order cancellations, 3-day returns, pickup codes, and Cashfree / UPI refunds work on Valley Rush.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyShell
      title="Cancellation, Returns & Refund Policy"
      intro={
        <p>
          This policy explains how cancellations, returns and refunds work for orders placed on
          Valley Rush, operated by{" "}
          <span className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</span>. It
          forms part of our{" "}
          <Link href="/policies/terms-of-use" className="text-[#0071E3] hover:underline">
            Terms of Use
          </Link>
          .
        </p>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">1. Cancelling an order</h2>
        <p className="mt-2">
          <span className="font-medium text-[#1D1D1F]">Before the order is out for delivery</span>{" "}
          you can cancel it free of charge from Orders &rarr; select the order &rarr; Cancel order
          (while Placed, Confirmed or Packed). After the order is out for delivery it can no longer
          be cancelled in the app; you may refuse visibly damaged or tampered packages at the door.
        </p>
        <p className="mt-2">
          An order may be cancelled by the Seller or Valley Rush if items go out of stock, the shop
          is closed, or due to pricing error, fraud check or undeliverable address — any paid amount
          is refunded in full. Unpaid online orders cancel automatically after 30 minutes.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">2. Returns (within 3 days)</h2>
        <p className="mt-2">
          You may request a return within <span className="font-medium text-[#1D1D1F]">3 days of delivery</span>{" "}
          from Orders &rarr; select the order &rarr; Return items when:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>the product delivered is damaged, defective, expired or spoiled;</li>
          <li>the product is different from what you ordered (wrong item, size, colour or qty);</li>
          <li>items are missing from the order.</li>
        </ul>
        <p className="mt-2">
          If approved, a delivery partner checks the item, takes a photo and asks for the{" "}
          <span className="font-medium text-[#1D1D1F]">4-digit pickup code</span> shown in your app
          (share the code only after pickup). Perishable goods accepted at the door, opened hygiene
          or personal care products, &ldquo;non-returnable&rdquo; items, and post-delivery misuse
          damage are not returnable unless damaged, defective or wrong on arrival.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">3. Refunds &amp; timelines</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D2D2D7]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D2D2D7] bg-[#F5F5F7] text-[#1D1D1F]">
              <tr>
                <th className="px-4 py-3 font-semibold">Situation</th>
                <th className="px-4 py-3 font-semibold">Refund amount</th>
                <th className="px-4 py-3 font-semibold">Refunded to</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2D2D7]">
              <tr>
                <td className="px-4 py-2.5">You cancel before dispatch</td>
                <td className="px-4 py-2.5">Full order amount</td>
                <td className="px-4 py-2.5">Original payment method</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Seller or Valley Rush cancels</td>
                <td className="px-4 py-2.5">Full order amount</td>
                <td className="px-4 py-2.5">Original payment method</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Whole order returned</td>
                <td className="px-4 py-2.5">Full amount paid, including delivery fee</td>
                <td className="px-4 py-2.5">Original payment method</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">Some items returned</td>
                <td className="px-4 py-2.5">Amount paid for those items</td>
                <td className="px-4 py-2.5">Original payment method</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5">COD order returned</td>
                <td className="px-4 py-2.5">As above</td>
                <td className="px-4 py-2.5">Your UPI ID provided with return</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3">
          Customer care approves refunds within 3 days after collection/approval. Banks typically
          credit within: <span className="font-medium text-[#1D1D1F]">UPI: 1–3 working days</span>,{" "}
          <span className="font-medium text-[#1D1D1F]">Debit/credit cards: 5–7 working days</span>,{" "}
          <span className="font-medium text-[#1D1D1F]">Net banking &amp; wallets: 3–7 working days</span>.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">4. Cash on Delivery</h2>
        <p className="mt-2">
          Cancelled COD orders need no refund. Repeatedly refusing COD orders without valid cause
          (damage, wrong item or tampering) may result in COD being disabled for the account.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Contact</h2>
        <p className="mt-2">
          Help &amp; Support in the app &middot; support@valleyrush.shop &middot; 9103284250 (9:00
          AM – 9:00 PM, all days). Escalations:{" "}
          <Link href="/policies/grievance-redressal" className="text-[#0071E3] hover:underline">
            Grievance Redressal
          </Link>
          .
        </p>
      </section>
    </PolicyShell>
  );
}
