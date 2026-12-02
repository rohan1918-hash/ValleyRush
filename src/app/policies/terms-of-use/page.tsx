import type { Metadata } from "next";
import Link from "next/link";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of Use governing Valley Rush apps, website, marketplace orders, Cashfree payments, Legal Metrology, and governing law.",
};

export default function TermsOfUsePage() {
  return (
    <PolicyShell
      title="Terms of Use"
      intro={
        <>
          <p>
            These Terms of Use (&ldquo;Terms&rdquo;) govern your access to and use of the Valley
            Rush website and mobile applications (together, the &ldquo;Platform&rdquo;). The
            Platform is owned and operated by{" "}
            <span className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</span>, a
            company incorporated under the Companies Act, 2013 (CIN:{" "}
            <span className="font-medium text-[#1D1D1F]">U47912JK2026PTC020102</span>), with its
            registered office at Near Old Jamia, Bandipora, Baramulla - 193502, Jammu &amp;
            Kashmir, India (&ldquo;Valley Rush&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; or
            &ldquo;our&rdquo;).
          </p>
          <p className="mt-3">
            By creating an account, placing an order, or otherwise using the Platform, you agree to
            these Terms, our{" "}
            <Link href="/policies/privacy-policy" className="text-[#0071E3] hover:underline">
              Privacy Policy
            </Link>
            , our{" "}
            <Link href="/policies/refund-policy" className="text-[#0071E3] hover:underline">
              Cancellation, Returns &amp; Refund Policy
            </Link>
            , and our{" "}
            <Link href="/policies/shipping-policy" className="text-[#0071E3] hover:underline">
              Shipping &amp; Delivery Policy
            </Link>
            , each of which forms part of these Terms.
          </p>
          <p className="mt-3">
            These Terms are an electronic record under the Information Technology Act, 2000 and the
            rules made under it, published in accordance with Rule 3(1) of the Information
            Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
          </p>
        </>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">1. Our role: a marketplace</h2>
        <p className="mt-2">
          Valley Rush is an online marketplace. Products listed on the Platform are sold by
          independent, verified sellers (&ldquo;Sellers&rdquo;), not by Valley Rush unless a listing
          expressly says it is sold by us. When you buy a product, the contract of sale is directly
          between you and the Seller. We provide the technology, payment collection, customer
          support and, where shown, delivery through our delivery partners. Orders and checkouts are
          completed inside the Valley Rush mobile app; this website showcases categories and
          directs customers to the official app.
        </p>
        <p className="mt-2">
          Each product page in the app shows the name of the Seller. Seller details, including the
          Seller&apos;s address and contact information, are available on request through Help &amp;
          Support, as required by the Consumer Protection (E-Commerce) Rules, 2020.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">2. Eligibility and your account</h2>
        <p className="mt-2">
          You must be at least 18 years old and competent to contract under the Indian Contract Act,
          1872. If you are under 18, you may use the Platform only with the involvement of a parent
          or guardian. You must provide accurate, current and complete information and keep it
          updated. Your mobile number or email is verified with a one-time password (OTP) or
          verification link.
        </p>
        <p className="mt-2">
          You are responsible for all activity under your account and for keeping your password and
          OTPs confidential. Tell us immediately at{" "}
          <span className="font-medium text-[#1D1D1F]">support@valleyrush.shop</span> if you
          suspect unauthorised use. One person may hold only one customer account. We may suspend or
          close accounts that are fake, duplicated, used for fraud or that breach these Terms.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          3. Products, prices and availability
        </h2>
        <p className="mt-2">
          Product descriptions, images, specifications and prices are provided by Sellers. We work
          to keep them accurate but do not warrant that every description is complete or error-free.
          Images are for illustration; actual packaging may vary.
        </p>
        <p className="mt-2">
          All prices are in Indian Rupees and include applicable GST unless stated otherwise.
          Delivery fees, any surge or convenience fee and discounts are shown separately at checkout
          before you pay. Each listing in the app shows the maximum retail price (MRP), the selling
          price and, where applicable, the country of origin, as required by the Legal Metrology
          (Packaged Commodities) Rules, 2011. Availability is not guaranteed until the Seller
          accepts your order. If a product becomes unavailable or a price was displayed incorrectly,
          the Seller may cancel the order and any amount you paid will be refunded in full.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          4. Orders and contract formation
        </h2>
        <p className="mt-2">
          Placing an order is an offer to buy. The contract is formed when the Seller accepts your
          order; you will see the status change to &ldquo;Confirmed&rdquo; in the app. A single
          checkout may contain products from more than one Seller, in which case it is split into
          separate orders, one per Seller, each with its own delivery, fees and status. We may limit
          quantities, refuse or cancel orders that appear fraudulent, are placed for resale in
          commercial quantities, or that breach these Terms.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Payments</h2>
        <p className="mt-2">
          You can pay online (UPI, debit and credit cards, net banking, wallets) through our payment
          partner <span className="font-medium text-[#1D1D1F]">Cashfree Payments India Private Limited</span>,
          an RBI-authorised payment aggregator, or by Cash on Delivery (COD) where available. Card
          and bank details are entered on the payment partner&apos;s secure page; Valley Rush does
          not store your full card number, CVV or UPI PIN.
        </p>
        <p className="mt-2">
          COD may be unavailable for some orders, locations or order values. COD orders must be paid
          in full at the time of delivery, in cash or by scanning the UPI QR shown by our delivery
          partner. If an online payment is debited but the order is not confirmed, the amount is
          automatically refunded to the original payment method, normally within 5–7 working days.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">6. Coupons and offers</h2>
        <p className="mt-2">
          Coupons and offers are subject to their stated terms (minimum order value, validity,
          maximum discount and usage limits). They have no cash value, cannot be combined unless
          stated and may be withdrawn if misused. If an order is cancelled or partly refunded, the
          refund reflects the amount you actually paid.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">7. Delivery</h2>
        <p className="mt-2">
          Delivery timelines, fees and areas are described in our{" "}
          <Link href="/policies/shipping-policy" className="text-[#0071E3] hover:underline">
            Shipping &amp; Delivery Policy
          </Link>
          . Estimated times are indicative and may be affected by weather, traffic, local
          restrictions or Seller preparation time.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          8. Cancellations, returns and refunds
        </h2>
        <p className="mt-2">
          You may cancel an order, and request a return or refund, as set out in our{" "}
          <Link href="/policies/refund-policy" className="text-[#0071E3] hover:underline">
            Cancellation, Returns &amp; Refund Policy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">9. Your conduct</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            Do not use the Platform for any unlawful, fraudulent or abusive purpose, or to place
            orders you do not intend to accept.
          </li>
          <li>
            Do not post reviews or content that is false, defamatory, obscene, hateful, infringing
            or violates Rule 3(1)(b) of the IT Rules, 2021.
          </li>
          <li>Do not harass, threaten or abuse Sellers, delivery partners or our staff.</li>
          <li>
            Do not attempt to gain unauthorised access to, scrape, reverse-engineer, overload or
            disrupt the Platform.
          </li>
          <li>Do not misuse coupons, referral benefits, refunds or COD.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          10. Reviews and content you submit
        </h2>
        <p className="mt-2">
          Reviews must reflect your genuine experience with a product you bought. By submitting
          content, you grant Valley Rush a non-exclusive, royalty-free, worldwide licence to use,
          display and reproduce it in connection with the Platform. We may moderate or remove
          content that breaches these Terms.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">11. Intellectual property</h2>
        <p className="mt-2">
          The Platform, the Valley Rush name and logo, and all software, design and content we
          provide are owned by or licensed to Valleyrush Hub Private Limited and are protected by
          law. You may use them only for personal, non-commercial purposes. If you believe content
          on the Platform infringes your rights, write to{" "}
          <span className="font-medium text-[#1D1D1F]">grievance@valleyrush.shop</span>.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">12. Disclaimers</h2>
        <p className="mt-2">
          The Platform is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis.
          Product warranties, where offered, are provided by the Seller or the manufacturer, not by
          Valley Rush. Nothing in these Terms limits your rights as a consumer under the Consumer
          Protection Act, 2019.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">13. Limitation of liability</h2>
        <p className="mt-2">
          To the maximum extent permitted by law, Valley Rush is not liable for indirect,
          incidental, special or consequential losses. Our total liability for any claim relating to
          an order is limited to the amount you paid for that order, except where liability cannot
          be limited by law.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">14. Indemnity</h2>
        <p className="mt-2">
          You agree to indemnify Valleyrush Hub Private Limited, its directors, employees and
          delivery partners against claims, losses and costs arising from your breach of these
          Terms or misuse of the Platform.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          15. Suspension and termination
        </h2>
        <p className="mt-2">
          You may stop using the Platform and delete your account at any time (see our{" "}
          <Link href="/policies/account-deletion" className="text-[#0071E3] hover:underline">
            Account Deletion
          </Link>{" "}
          page). We may suspend or terminate access for breach of these Terms, suspected fraud, or
          where required by law.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">16. Grievances</h2>
        <p className="mt-2">
          Contact Help &amp; Support in the app or{" "}
          <span className="font-medium text-[#1D1D1F]">support@valleyrush.shop</span>, or escalate
          to our Grievance Officer under{" "}
          <Link href="/policies/grievance-redressal" className="text-[#0071E3] hover:underline">
            Grievance Redressal
          </Link>
          . We acknowledge complaints within 48 hours and aim to resolve them within one month.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          17. Governing law and disputes
        </h2>
        <p className="mt-2">
          These Terms are governed by the laws of India. Subject to your rights under the Consumer
          Protection Act, 2019 to approach a consumer commission, courts at Srinagar, Jammu and
          Kashmir shall have jurisdiction over disputes arising out of these Terms.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">18. Changes to these Terms</h2>
        <p className="mt-2">
          We may update these Terms from time to time. The latest effective date is shown at the
          top of this page, and continuing to use the Platform after a change means you accept the
          updated Terms.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">19. Contact us</h2>
        <p className="mt-2">
          Valleyrush Hub Private Limited, Near Old Jamia, Bandipora, Baramulla - 193502, Jammu
          &amp; Kashmir, India &middot; Email: support@valleyrush.shop &middot; Phone: 9103284250
          (9:00 AM – 9:00 PM, all days)
        </p>
      </section>
    </PolicyShell>
  );
}
