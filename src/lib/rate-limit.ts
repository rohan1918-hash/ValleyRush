import "server-only";
import { getDb } from "./db/driver";

let operationsSinceCleanup = 0;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Fixed-window rate limiter for auth, contact, upload, and API routes.
 * Cleans up expired buckets opportunistically to prevent unbounded memory growth.
 */
export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = Date.now();
  const resetAt = now + windowMs;
  const db = await getDb();
  const row = await db.queryOne<{ request_count: number; reset_at: number }>(
    `INSERT INTO rate_limit_buckets (bucket_key, request_count, reset_at)
     VALUES ($1, 1, $2)
     ON CONFLICT (bucket_key) DO UPDATE SET
       request_count = CASE
         WHEN rate_limit_buckets.reset_at <= $3 THEN 1
         ELSE rate_limit_buckets.request_count + 1
       END,
       reset_at = CASE
         WHEN rate_limit_buckets.reset_at <= $3 THEN $2
         ELSE rate_limit_buckets.reset_at
       END
     RETURNING request_count, reset_at`,
    [key, resetAt, now]
  );

  if (!row) throw new Error("Rate limit counter was not returned by the database.");
  operationsSinceCleanup += 1;
  if (operationsSinceCleanup >= 250) {
    operationsSinceCleanup = 0;
    await db.execute("DELETE FROM rate_limit_buckets WHERE reset_at <= $1", [now]);
  }

  return {
    allowed: Number(row.request_count) <= maxRequests,
    remaining: Math.max(0, maxRequests - Number(row.request_count)),
    resetAt: Number(row.reset_at),
  };
}
