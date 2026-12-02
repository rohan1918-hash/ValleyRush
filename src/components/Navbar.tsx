"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Search, Settings, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "./AuthContext";
import { SearchModal } from "./SearchModal";
import { SmartImage } from "./SmartImage";

const CORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/careers", label: "Careers" },
  { href: "/about", label: "About Us" },
  { href: "/support", label: "Help & Support" },
  { href: "/contact", label: "Contact Us" },
];

export function Navbar({ bannerText, bannerEnabled }: { bannerText?: string; bannerEnabled?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {bannerEnabled && bannerText && (
        <div className="border-b border-[#D2D2D7] bg-[#F5F5F7] px-4 py-2 text-center text-xs text-[#1D1D1F]">
          <span className="font-medium">{bannerText}</span>{" "}
          <Link href="/apk" className="ml-1 font-medium text-[#0071E3] hover:underline">
            Learn more
          </Link>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-[#D2D2D7] bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.12em] text-[#1D1D1F] transition-opacity hover:opacity-80"
          >
            <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-[#D2D2D7] bg-white">
              <SmartImage
                src="/images/valley-rush-logo.png"
                alt="Valley Rush logo"
                fill
                sizes="32px"
                priority
                className="object-contain p-0.5"
              />
            </div>
            <span>VALLEY RUSH</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
            {CORE_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 text-[13px] transition-colors ${
                    active
                      ? "font-medium text-[#1D1D1F]"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#1D1D1F]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
              aria-label="Search products and categories"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {user ? (
              <div className="hidden items-center gap-3 lg:flex">
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className={`inline-flex items-center gap-1 text-[13px] transition-colors ${
                      isActive("/admin")
                        ? "font-medium text-[#635BFF]"
                        : "text-[#6E6E73] hover:text-[#1D1D1F]"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  href="/settings"
                  className={`inline-flex items-center gap-1 text-[13px] transition-colors ${
                    isActive("/settings")
                      ? "font-medium text-[#1D1D1F]"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1 text-[13px] text-[#6E6E73] transition-colors hover:text-[#1D1D1F] disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{loggingOut ? "Signing out..." : "Logout"}</span>
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-3 lg:flex">
                <Link
                  href="/login"
                  className={`text-[13px] transition-colors ${
                    isActive("/login")
                      ? "font-medium text-[#1D1D1F]"
                      : "text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-[#0071E3] px-3.5 py-1 text-[13px] font-medium text-white transition-colors hover:bg-[#0062C4]"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] lg:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#D2D2D7] bg-white lg:hidden"
            >
              <nav aria-label="Mobile navigation" className="mx-auto max-w-6xl space-y-1 px-4 py-4 sm:px-6">
                {CORE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-lg px-3 py-2.5 text-sm ${
                      isActive(item.href)
                        ? "bg-[#F5F5F7] font-medium text-[#1D1D1F]"
                        : "text-[#1D1D1F] hover:bg-[#F5F5F7]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/search"
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-sm ${
                    isActive("/search")
                      ? "bg-[#F5F5F7] font-medium text-[#1D1D1F]"
                      : "text-[#1D1D1F] hover:bg-[#F5F5F7]"
                  }`}
                >
                  Search
                </Link>

                <div className="my-2 border-t border-[#D2D2D7]" />

                {user ? (
                  <>
                    <div className="px-3 py-1.5 text-xs text-[#6E6E73]">
                      Signed in as <span className="font-medium text-[#1D1D1F]">{user.fullName}</span>
                    </div>
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#635BFF] hover:bg-[#F5F5F7]"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/settings"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm text-[#1D1D1F] hover:bg-[#F5F5F7]"
                    >
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="block w-full rounded-lg px-3 py-2.5 text-left text-sm text-[#1D1D1F] hover:bg-[#F5F5F7]"
                    >
                      {loggingOut ? "Signing out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-3 px-3 pt-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-full border border-[#D2D2D7] py-2 text-center text-sm font-medium text-[#1D1D1F]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-full bg-[#0071E3] py-2 text-center text-sm font-medium text-white"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
