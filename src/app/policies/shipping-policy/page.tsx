import type { Metadata } from "next";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description:
    "Bandipora 20 km delivery area, 15 km shop range, ₹20 base fee, live map tracking, and delivery terms for Valley Rush.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyShell
      title="Shipping & Delivery Policy"
      intro={
        <p>
          This policy describes how orders placed on Valley Rush are delivered. Valley Rush is
          operated by{" "}
          <span className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</span>.
        </p>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">1. Delivery area</h2>
        <p className="mt-2">
          We currently deliver only in and around Bandipora: to addresses{" "}
          <span className="font-medium text-[#1D1D1F]">
            within 20 km of Bandipora Main Market (PIN 193502)
          </span>
          , measured in a straight line from Bandipora Main Market. Addresses outside this area
          cannot be saved or used to order. Within the area, each shop delivers up to a maximum road
          distance of <span className="font-medium text-[#1D1D1F]">15 km from the shop</span>.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">2. Who delivers</h2>
        <p className="mt-2">
          Orders are picked up from the Seller and delivered by Valley Rush&apos;s delivery
          partners. One checkout with products from multiple shops is split into one order per shop,
          each delivered separately.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">3. Delivery timelines</h2>
        <p className="mt-2">
          Once confirmed and packed by the Seller, a delivery partner picks up your order and you
          can track them live on the map in the app. Most orders arrive the same day (subject to
          weather, traffic, local restrictions and Seller prep time). If we cannot deliver within a
          reasonable time, you may cancel for a full refund.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">4. Delivery fees</h2>
        <p className="mt-2">Calculated from road distance between the shop and your delivery pin:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>A base fee of ₹20 per order, covering the first 2 km;</li>
          <li>₹10 for every additional km beyond that;</li>
          <li>An additional surge fee during peak hours or bad weather, when applicable.</li>
        </ul>
        <p className="mt-2">
          The exact fee for every shop in your cart is displayed at checkout before you pay, and
          includes applicable taxes.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Receiving your order</h2>
        <p className="mt-2">
          Ensure someone is available and reachable by phone. Check the package at the door and
          refuse visibly damaged, tampered, or wrong packages. For Cash on Delivery orders, pay in
          cash or scan the UPI QR shown by the delivery partner. Delivery partners may capture a
          proof photo of delivery.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">6. Failed delivery</h2>
        <p className="mt-2">
          If the delivery partner cannot reach you after reasonable attempts or the address is
          inaccessible, the order may be returned to the Seller and cancelled. For prepaid orders,
          the amount is refunded after deducting the delivery fee unless failure was our fault.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">7. Contact</h2>
        <p className="mt-2">
          Help &amp; Support in the app &middot; support@valleyrush.shop &middot; 9103284250 (9:00
          AM – 9:00 PM, all days).
        </p>
      </section>
    </PolicyShell>
  );
}
