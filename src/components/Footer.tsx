import Link from "next/link";
import { Phone } from "lucide-react";
import { SmartImage } from "./SmartImage";

export function Footer({ supportPhone = "+91 9103284250" }: { supportPhone?: string }) {
  const cleanDigits = supportPhone.replace(/[^+\d]/g, "");

  return (
    <footer className="border-t border-[#D2D2D7] bg-[#F5F5F7] text-[#6E6E73]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-[#D2D2D7] bg-white">
                <SmartImage
                  src="/images/valley-rush-logo.png"
                  alt="Valley Rush"
                  fill
                  sizes="36px"
                  className="object-contain p-0.5"
                />
              </div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#1D1D1F]">
                VALLEY RUSH
              </p>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#6E6E73]">
              Neighbourhood shops in Bandipora, right on your phone. Browse categories online,
              then order inside the Valley Rush app with transparent pricing and no hidden fees.
            </p>
            <div className="mt-4 space-y-1 text-xs leading-relaxed text-[#6E6E73]">
              <p className="font-medium text-[#1D1D1F]">Valleyrush Hub Private Limited</p>
              <p>CIN: U47912JK2026PTC020102</p>
              <p>Near Old Jamia, Bandipora, Baramulla - 193502, J&amp;K, India</p>
              <p>support@valleyrush.shop &middot; App ID: com.valleyrush.customer</p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-[#1D1D1F]">
              <Phone className="h-4 w-4 text-[#0071E3]" aria-hidden="true" />
              <span className="text-xs text-[#6E6E73]">Customer Support:</span>
              <a
                href={`tel:${cleanDigits}`}
                className="font-medium text-[#1D1D1F] transition-colors hover:text-[#0071E3]"
              >
                {supportPhone}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]">
                Discover
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                <li>
                  <Link href="/" className="transition-colors hover:text-[#1D1D1F]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/products" className="transition-colors hover:text-[#1D1D1F]">
                    Products
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="transition-colors hover:text-[#1D1D1F]">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link href="/search" className="transition-colors hover:text-[#1D1D1F]">
                    Search
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]">
                Company & Support
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                <li>
                  <Link href="/about" className="transition-colors hover:text-[#1D1D1F]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="transition-colors hover:text-[#1D1D1F]">
                    Careers (Delivery Partner / Picker/Packer)
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-[#1D1D1F]">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/support" className="transition-colors hover:text-[#1D1D1F]">
                    Help & Support
                  </Link>
                </li>
                <li>
                  <Link href="/apk" className="transition-colors hover:text-[#1D1D1F]">
                    Valley Rush APK
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]">
                Policies &amp; Legal
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link href="/policies/terms-of-use" className="transition-colors hover:text-[#1D1D1F]">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link href="/policies/privacy-policy" className="transition-colors hover:text-[#1D1D1F]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/refund-policy" className="transition-colors hover:text-[#1D1D1F]">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link href="/policies/shipping-policy" className="transition-colors hover:text-[#1D1D1F]">
                    Shipping &amp; Delivery
                  </Link>
                </li>
                <li>
                  <Link href="/policies/delivery-partner-terms" className="transition-colors hover:text-[#1D1D1F]">
                    Delivery Partner Terms
                  </Link>
                </li>
                <li>
                  <Link href="/policies/grievance-redressal" className="transition-colors hover:text-[#1D1D1F]">
                    Grievance Redressal
                  </Link>
                </li>
                <li>
                  <Link href="/policies/account-deletion" className="transition-colors hover:text-[#1D1D1F]">
                    Account Deletion
                  </Link>
                </li>
                <li>
                  <Link href="/policies/cookie-policy" className="transition-colors hover:text-[#1D1D1F]">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#D2D2D7] pt-6 text-xs sm:flex-row sm:items-center">
          <p>Copyright &copy; 2026 Valley Rush. All rights reserved.</p>
          <p>Product discovery platform &middot; Ordering via official Valley Rush APK</p>
        </div>
        <p
          className="mt-4 text-center text-xs text-[#6E6E73]"
          style={{ fontFamily: '"Hiden Certon", Georgia, "Times New Roman", serif' }}
        >
          With Love By Valley Rush &copy; 2026
        </p>
      </div>
    </footer>
  );
}
