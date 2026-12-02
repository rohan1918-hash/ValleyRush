import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { loginSchema } from "@/lib/validation";
import { verifyPassword } from "@/lib/security";
import { findUserByEmail, recordAuditLog, stripPasswordHash } from "@/lib/db/repositories";
import { createUserSession } from "@/lib/auth";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "auth:login", 15, 15 * 60 * 1000);
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid login credentials.", 400);
    }

    const user = await findUserByEmail(parsed.data.email);
    if (!user) {
      return jsonError("Invalid email or password.", 401);
    }

    if (user.status === "suspended") {
      return jsonError(
        "This account has been suspended. Please contact customer support on +91 9103284250 or support@valleyrush.shop.",
        403
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return jsonError("Invalid email or password.", 401);
    }

    await createUserSession(user.id, parsed.data.rememberMe);

    if (user.role === "admin") {
      await recordAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        action: "ADMIN_LOGIN",
        entityType: "session",
        entityId: user.id,
        details: "Administrator signed in",
      });
    }

    return NextResponse.json({ user: stripPasswordHash(user) });
  } catch (error) {
    console.error("Login error:", error);
    return jsonError("Unable to sign in right now.", 500);
  }
}
