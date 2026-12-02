import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getSiteSettings } from "@/lib/db/repositories";

export async function GET() {
  await connection();
  const settings = await getSiteSettings();
  return NextResponse.json(
    { settings },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      },
    }
  );
}
