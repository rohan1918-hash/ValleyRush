import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { forgotPasswordSchema } from "@/lib/validation";
import { generateRandomToken, sha256Hex } from "@/lib/security";
import { createPasswordResetToken, findUserByEmail } from "@/lib/db/repositories";
import { getSiteUrl } from "@/lib/env";
import { enqueueJob } from "@/lib/job-queue";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:forgot", 8, 15 * 60 * 1000);
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid email address.", 400);
    }

    const user = await findUserByEmail(parsed.data.email);
    let devResetToken: string | undefined;

    if (user && user.status === "active") {
      const rawToken = generateRandomToken(24);
      const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      await createPasswordResetToken(user.id, sha256Hex(rawToken), expires);

      const resetUrl = `${getSiteUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
      await enqueueJob("send_email", {
        to: user.email,
        subject: "Reset your Valley Rush password",
        text: `Hi ${user.fullName},\n\nReset your Valley Rush password here:\n${resetUrl}\n\nThis link expires in 30 minutes.`,
        html: `<p>Hi ${user.fullName},</p><p>Reset your Valley Rush password using the link below:</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 30 minutes.</p>`,
      });

      if (process.env.NODE_ENV !== "production") {
        devResetToken = rawToken;
      }
    }

    return NextResponse.json({
      message: "If an account exists for that email, password reset instructions have been issued.",
      resetToken: devResetToken,
    });
  } catch {
    return jsonError("Unable to process password reset request.", 500);
  }
}
