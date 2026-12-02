import Link from "next/link";

export default function CategoryNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E6E73]">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
        Category not found.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
        That department does not exist. Browse our active Valley Rush categories or open the app to
        explore live inventory.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/categories"
          className="rounded-full bg-[#0071E3] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0062C4]"
        >
          All Categories
        </Link>
        <Link
          href="/apk"
          className="rounded-full border border-[#D2D2D7] px-6 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:border-[#1D1D1F]"
        >
          Get Valley Rush App
        </Link>
      </div>
    </div>
  );
}
