import { NextResponse } from "next/server";
import { connection } from "next/server";
import { listCategoriesPaginated } from "@/lib/db/repositories";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 24));
  const { categories, pagination } = await listCategoriesPaginated(page, limit);

  return NextResponse.json(
    { categories, pagination },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
