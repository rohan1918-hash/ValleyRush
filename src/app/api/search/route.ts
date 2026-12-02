import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit } from "@/lib/api-utils";
import { searchCatalogPaginated } from "@/lib/db/repositories";

export async function GET(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "public:search", 90, 60 * 1000);
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").slice(0, 120);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
  const results = await searchCatalogPaginated(query, page, limit);

  return NextResponse.json(results, {
    headers: {
      "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60",
    },
  });
}
