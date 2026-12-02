import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getDb } from "@/lib/db/driver";

export async function GET() {
  await connection();
  try {
    const db = await getDb();
    await db.queryOne<{ ok: number }>("SELECT 1 AS ok");
    return NextResponse.json(
      {
        ok: true,
        status: "healthy",
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        status: "unhealthy",
        timestamp: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
