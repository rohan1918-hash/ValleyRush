import { NextResponse } from "next/server";
import { listProductsPaginated, type ProductFilterOptions } from "@/lib/db/repositories";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sortParam = searchParams.get("sort");
  const validSorts = ["featured", "newest", "price_asc", "price_desc", "name_asc"] as const;
  const sort = validSorts.includes(sortParam as (typeof validSorts)[number])
    ? (sortParam as ProductFilterOptions["sort"])
    : "featured";

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 24));

  const { products, pagination } = await listProductsPaginated({
    categorySlug: searchParams.get("category") ?? undefined,
    availability: searchParams.get("availability") ?? undefined,
    featuredOnly: searchParams.get("featured") === "1",
    query: searchParams.get("q") ?? undefined,
    sort,
    page,
    limit,
  });

  return NextResponse.json(
    { products, pagination },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      },
    }
  );
}
