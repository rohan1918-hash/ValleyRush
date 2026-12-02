import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
        Item not listed on the website.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
        Live inventory, shop prices, and daily stock are managed directly in the Valley Rush mobile
        app. Download the app or browse our categories to see everything available around Bandipora.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/apk"
          className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
        >
          Download Valley Rush App
        </Link>
        <Link
          href="/categories"
          className="rounded-full border border-[#D2D2D7] px-6 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
        >
          View Categories
        </Link>
      </div>
    </div>
  );
}
