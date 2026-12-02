import "server-only";
import { NextResponse } from "next/server";
import { assertSameOrigin, getClientIp } from "./security";
import { checkRateLimit } from "./rate-limit";

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export async function enforceCsrfAndRateLimit(
  request: Request,
  bucketPrefix: string,
  maxRequests: number,
  windowMs: number
): Promise<NextResponse | null> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (!assertSameOrigin(request)) {
      return jsonError("Cross-origin request rejected.", 403);
    }
  }
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`${bucketPrefix}:${ip}`, maxRequests, windowMs);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }
  return null;
}
