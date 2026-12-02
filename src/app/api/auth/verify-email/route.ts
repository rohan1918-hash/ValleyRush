import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { generateRandomToken, sha256Hex } from "@/lib/security";
import { getSiteUrl } from "@/lib/env";
import { hasTransactionalEmailConfig, sendTransactionalEmail } from "@/lib/mailer";
import {
  createEmailVerificationToken,
  verifyEmailWithTokenHash,
} from "@/lib/db/repositories";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:verify-email", 15, 15 * 60 * 1000);
  if (blocked) return blocked;

  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token || typeof token !== "string" || token.length < 16) {
      return jsonError("Verification token is invalid.", 400);
    }

    const ok = await verifyEmailWithTokenHash(sha256Hex(token));
    if (!ok) {
      return jsonError("This verification link is invalid or has expired.", 400);
    }

    return NextResponse.json({ verified: true });
  } catch {
    return jsonError("Unable to verify email right now.", 500);
  }
}

export async function PUT(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:resend-verify", 5, 15 * 60 * 1000);
  if (blocked) return blocked;

  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Authentication required.", 401);
  }
  if (user.emailVerified) {
    return NextResponse.json({ alreadyVerified: true });
  }

  if (process.env.NODE_ENV === "production" && !hasTransactionalEmailConfig()) {
    return jsonError("Account email delivery is not configured. Please try again later.", 503);
  }

  const rawToken = generateRandomToken(24);
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await createEmailVerificationToken(user.id, sha256Hex(rawToken), expires);

  const verifyUrl = `${getSiteUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const delivery = await sendTransactionalEmail({
    to: user.email,
    subject: "Verify your Valley Rush account",
    text: `Hi ${user.fullName},\n\nConfirm your Valley Rush account by visiting:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
    html: `<p>Hi ${user.fullName},</p><p>Confirm your Valley Rush account by clicking the link below:</p><p><a href="${verifyUrl}">Verify email address</a></p><p>This link expires in 24 hours.</p>`,
  });

  if (process.env.NODE_ENV === "production" && !delivery.delivered) {
    return jsonError("Unable to send the verification email right now. Please try again later.", 503);
  }

  return NextResponse.json({
    sent: delivery.delivered,
    verificationToken: !delivery.delivered && process.env.NODE_ENV !== "production" ? rawToken : undefined,
  });
}
