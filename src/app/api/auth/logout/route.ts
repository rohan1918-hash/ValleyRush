import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit } from "@/lib/api-utils";
import { destroyCurrentSession } from "@/lib/auth";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:logout", 30, 5 * 60 * 1000);
  if (blocked) return blocked;

  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
