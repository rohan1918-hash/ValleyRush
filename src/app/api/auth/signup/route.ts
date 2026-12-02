import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { signupSchema } from "@/lib/validation";
import { generateRandomToken, hashPassword, sha256Hex } from "@/lib/security";
import {
  createEmailVerificationToken,
  createUser,
  findUserByEmail,
  recordAuditLog,
} from "@/lib/db/repositories";
import { createUserSession } from "@/lib/auth";
import { getSiteUrl } from "@/lib/env";
import { enqueueJob } from "@/lib/job-queue";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:signup", 10, 15 * 60 * 1000);
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Invalid sign up details.",
        400,
        parsed.error.flatten().fieldErrors
      );
    }

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await createUser({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      passwordHash,
      role: "user",
    });

    const rawVerifyToken = generateRandomToken(24);
    const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    await createEmailVerificationToken(user.id, sha256Hex(rawVerifyToken), verifyExpires);

    const verifyUrl = `${getSiteUrl()}/verify-email?token=${encodeURIComponent(rawVerifyToken)}`;
    await enqueueJob("send_email", {
      to: user.email,
      subject: "Verify your Valley Rush account",
      text: `Hi ${user.fullName},\n\nConfirm your Valley Rush account by visiting:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
      html: `<p>Hi ${user.fullName},</p><p>Confirm your Valley Rush account by clicking the link below:</p><p><a href="${verifyUrl}">Verify email address</a></p><p>This link expires in 24 hours.</p>`,
    });

    await createUserSession(user.id, false);
    await recordAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: "USER_SIGNUP",
      entityType: "user",
      entityId: user.id,
      details: "Registered new Valley Rush account",
    });

    return NextResponse.json(
      {
        user,
        verificationToken:
          process.env.NODE_ENV !== "production" ? rawVerifyToken : undefined,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return jsonError("Unable to create account right now.", 500);
  }
}
