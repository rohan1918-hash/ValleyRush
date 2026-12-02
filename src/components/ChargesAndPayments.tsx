import { CheckCircle2 } from "lucide-react";

const DELIVERY_CHARGES = [
  { label: "Delivery area", value: "Within 20 km of Bandipora Main Market (PIN 193502)" },
  { label: "Delivery fee", value: "₹20 per order" },
  { label: "Included distance", value: "First 2 km" },
  { label: "Beyond that", value: "₹10 per km" },
  { label: "Delivery range", value: "Up to 15 km from the shop" },
  { label: "Minimum order", value: "₹100" },
];

const PAYMENT_REFUND_POINTS = [
  "Pay by UPI, cards, net banking, wallets, or cash on delivery",
  "Online payments processed securely by Cashfree Payments",
  "Cancel free of charge until your order is out for delivery",
  "Returns within 3 days of delivery for damaged, wrong, or missing items",
  "Approved refunds go back to your original payment method",
];

export function ChargesAndPayments({ compact = false }: { compact?: boolean }) {
  return (
    <div>
      <div className={compact ? "max-w-2xl" : "max-w-2xl"}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#142B55]">
          Charges &amp; Payments
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
          Clear pricing, no surprises.
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#6E6E73]">
          The item prices, delivery fee, and any discount are all shown before you pay.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Delivery charges */}
        <div className="rounded-2xl border border-[#D2D2D7]/80 bg-white p-6 sm:p-7">
          <h3 className="text-base font-semibold tracking-tight text-[#1D1D1F]">
            Delivery charges
          </h3>
          <dl className="mt-4 divide-y divide-[#D2D2D7]/60 text-xs sm:text-sm">
            {DELIVERY_CHARGES.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 py-3 first:pt-1 last:pb-0"
              >
                <dt className="shrink-0 text-[#6E6E73]">{row.label}</dt>
                <dd className="text-right font-medium text-[#1D1D1F]">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Payments & refunds */}
        <div className="rounded-2xl border border-[#D2D2D7]/80 bg-white p-6 sm:p-7">
          <h3 className="text-base font-semibold tracking-tight text-[#1D1D1F]">
            Payments &amp; refunds
          </h3>
          <ul className="mt-5 space-y-3.5 text-xs leading-relaxed text-[#6E6E73] sm:text-sm">
            {PAYMENT_REFUND_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3]"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
