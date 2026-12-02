import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { resetPasswordSchema } from "@/lib/validation";
import { hashPassword, sha256Hex } from "@/lib/security";
import { consumePasswordResetToken } from "@/lib/db/repositories";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:reset", 10, 15 * 60 * 1000);
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid reset input.", 400);
    }

    const newHash = await hashPassword(parsed.data.password);
    const userId = await consumePasswordResetToken(sha256Hex(parsed.data.token), newHash);
    if (!userId) {
      return jsonError("This reset link is invalid or has expired.", 400);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Unable to reset password right now.", 500);
  }
}
