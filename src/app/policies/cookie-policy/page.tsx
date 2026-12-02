import type { Metadata } from "next";
import Link from "next/link";
import { PolicyShell } from "@/components/PolicyShell";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Details on strictly necessary authentication cookies and optional local browser storage used by the Valley Rush website.",
};

export default function CookiePolicyPage() {
  return (
    <PolicyShell
      title="Cookie Policy"
      intro={
        <p>
          Valley Rush (operated by{" "}
          <span className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</span>) uses a
          minimal set of cookies and browser storage on this website. We do not use advertising
          cookies, retargeting pixels, or third-party behavioral tracking SDKs.
        </p>
      }
    >
      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          1. Cookies &amp; Local Storage Actually Used
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D2D2D7]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D2D2D7] bg-[#F5F5F7] text-[#1D1D1F]">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2D2D7]">
              <tr>
                <td className="px-4 py-3 font-mono text-[#1D1D1F]">vr_session</td>
                <td className="px-4 py-3">Strictly Necessary Cookie (HttpOnly)</td>
                <td className="px-4 py-3">
                  Maintains signed-in authentication using a signed token. Set only when you log in
                  or sign up.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-[#1D1D1F]">vr_cookie_consent</td>
                <td className="px-4 py-3">Preference Storage</td>
                <td className="px-4 py-3">
                  Stores your cookie consent choice (&ldquo;essential&rdquo; or &ldquo;all&rdquo;).
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-[#1D1D1F]">vr_recent_searches</td>
                <td className="px-4 py-3">Optional Local Storage</td>
                <td className="px-4 py-3">
                  Remembers recent website search terms locally in your browser when enabled.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">
          2. Zero Third-Party Tracking or Ad Networks
        </h2>
        <p className="mt-2">
          This website does not load Google Analytics, Meta Pixel, behavioral ad brokers, or
          cross-site tracking scripts.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">3. Managing Preferences</h2>
        <p className="mt-2">
          Select &ldquo;Essential Only&rdquo; on our cookie consent banner, clear site cookies in
          your browser settings, or toggle search history in{" "}
          <Link href="/settings" className="text-[#0071E3] hover:underline">
            Account Settings
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-[#1D1D1F]">4. Contact</h2>
        <p className="mt-2">
          support@valleyrush.shop &middot; 9103284250 (9:00 AM – 9:00 PM, all days)
        </p>
      </section>
    </PolicyShell>
  );
}
