import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getSiteUrl } from "@/lib/env";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: "VALLEY RUSH",
  title: {
    default: "VALLEY RUSH — Shop More · Live Better.",
    template: "%s | VALLEY RUSH",
  },
  description:
    "Valley Rush connects households within 20 km of Bandipora Main Market (PIN 193502) with local shops — groceries, medicines, fashion, electronics, and home appliances.",
  keywords: [
    "Valley Rush",
    "Bandipora delivery",
    "Bandipora groceries",
    "Bandipora pharmacy medicines",
    "Valleyrush Hub Private Limited",
  ],
  alternates: {
    canonical: "./",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "VALLEY RUSH",
    title: "VALLEY RUSH — Shop More · Live Better.",
    description:
      "Neighbourhood shops within 20 km of Bandipora Main Market — browse categories online and order in the Valley Rush app.",
    images: [
      {
        url: "/images/about-editorial.jpg",
        width: 1200,
        height: 800,
        alt: "Valley Rush — Shop More · Live Better.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VALLEY RUSH — Shop More · Live Better.",
    description:
      "Neighbourhood shops within 20 km of Bandipora Main Market — browse categories online and order in the Valley Rush app.",
    images: ["/images/about-editorial.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-[#1D1D1F]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
