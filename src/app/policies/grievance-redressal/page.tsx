import type { Metadata } from "next";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Grievance Redressal",
  description:
    "Grievance Redressal mechanism and Grievance Officer contact details under Consumer Protection (E-Commerce) Rules 2020, IT Rules 2021, and DPDP Act 2023.",
};

export default function GrievanceRedressalPage() {
  return (
    <PolicyShell
      title="Grievance Redressal"
      intro={
        <p>
          Valleyrush Hub Private Limited, which operates Valley Rush, maintains a grievance
          redressal mechanism in accordance with the Consumer Protection (E-Commerce) Rules, 2020,
          the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules,
          2021, and the Digital Personal Data Protection Act, 2023.
        </p>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          1. Raise it with Help &amp; Support first
        </h2>
        <p className="mt-2">
          Most issues — a missing item, refund, or delivery issue — are solved fastest through
          Account &rarr; Help &amp; Support in the app, where your order details attach
          automatically.
        </p>
        <p className="mt-2 text-[#1D1D1F]">
          Email: support@valleyrush.shop &middot; Phone: 9103284250 (9:00 AM – 9:00 PM, all days)
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          2. Escalate to the Grievance Officer
        </h2>
        <div className="mt-3 rounded-xl border border-[#D2D2D7] bg-[#F5F5F7] p-5 text-xs leading-relaxed text-[#1D1D1F]">
          <p className="font-semibold">Grievance Officer, Valleyrush Hub Private Limited</p>
          <p className="mt-1 text-[#6E6E73]">
            Near Old Jamia, Bandipora, Baramulla - 193502, Jammu &amp; Kashmir, India
          </p>
          <p className="mt-1">
            Email: <span className="font-medium">grievance@valleyrush.shop</span>
          </p>
        </div>
        <p className="mt-3">
          Please include your registered mobile number or email, order number (if any), description
          of the issue, and supporting screenshots or photos.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">3. Our commitment</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            We acknowledge every complaint within{" "}
            <span className="font-medium text-[#1D1D1F]">48 hours</span> with a ticket or reference
            number.
          </li>
          <li>
            We resolve complaints within{" "}
            <span className="font-medium text-[#1D1D1F]">one month</span> of receipt, and sooner
            wherever possible.
          </li>
          <li>
            Requests regarding content under Rule 3(1)(b) of the IT Rules, 2021 are acted on within
            statutory timelines.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">4. Further remedies</h2>
        <p className="mt-2">
          If you are not satisfied with the resolution, you may approach the National Consumer
          Helpline (dial 1915 or visit consumerhelpline.gov.in), file a complaint on the e-Daakhil
          portal of the consumer commissions, or — for personal data matters — complain to the Data
          Protection Board of India.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">5. Seller information</h2>
        <p className="mt-2">
          For any product, you can ask Help &amp; Support for the Seller&apos;s name, address and
          contact details. Sellers on Valley Rush are verified through KYC before they can sell.
        </p>
      </section>
    </PolicyShell>
  );
}
