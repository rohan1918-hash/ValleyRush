import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { createUserSession, requireAuthenticatedUser } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validation";
import { hashPassword, verifyPassword } from "@/lib/security";
import {
  deleteAllSessionsForUser,
  findUserById,
  recordAuditLog,
  updateUserPassword,
} from "@/lib/db/repositories";

export async function PATCH(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "account:password", 10, 15 * 60 * 1000);
  if (blocked) return blocked;

  const authUser = await requireAuthenticatedUser();
  if (!authUser) return jsonError("Authentication required.", 401);

  try {
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid password input.", 400);
    }

    const fullUser = await findUserById(authUser.id);
    if (!fullUser) return jsonError("Account not found.", 404);

    const valid = await verifyPassword(parsed.data.currentPassword, fullUser.passwordHash);
    if (!valid) {
      return jsonError("Current password is incorrect.", 400);
    }

    const nextHash = await hashPassword(parsed.data.newPassword);
    await updateUserPassword(authUser.id, nextHash);
    await deleteAllSessionsForUser(authUser.id);
    await createUserSession(authUser.id, true);

    await recordAuditLog({
      actorUserId: authUser.id,
      actorEmail: authUser.email,
      action: "USER_PASSWORD_CHANGED",
      entityType: "user",
      entityId: authUser.id,
      details: "Password rotated from account settings",
    });

    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Unable to update password.", 500);
  }
}
