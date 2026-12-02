import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { destroyCurrentSession, requireAuthenticatedUser } from "@/lib/auth";
import { deleteAccountSchema } from "@/lib/validation";
import { verifyPassword } from "@/lib/security";
import {
  deleteUserById,
  findUserById,
  listUsersForAdmin,
  recordAuditLog,
} from "@/lib/db/repositories";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "account:delete", 5, 15 * 60 * 1000);
  if (blocked) return blocked;

  const authUser = await requireAuthenticatedUser();
  if (!authUser) return jsonError("Authentication required.", 401);

  try {
    const body = await request.json();
    const parsed = deleteAccountSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid deletion request.", 400);
    }

    const fullUser = await findUserById(authUser.id);
    if (!fullUser) return jsonError("Account not found.", 404);

    const valid = await verifyPassword(parsed.data.password, fullUser.passwordHash);
    if (!valid) {
      return jsonError("Password is incorrect.", 400);
    }

    if (fullUser.role === "admin") {
      const allUsers = await listUsersForAdmin();
      const activeAdmins = allUsers.filter((u) => u.role === "admin" && u.status === "active");
      if (activeAdmins.length <= 1) {
        return jsonError(
          "Cannot delete the sole active administrator account.",
          400
        );
      }
    }

    await recordAuditLog({
      actorUserId: authUser.id,
      actorEmail: authUser.email,
      action: "USER_ACCOUNT_DELETED",
      entityType: "user",
      entityId: authUser.id,
      details: "User deleted their own account",
    });

    await deleteUserById(authUser.id);
    await destroyCurrentSession();

    return NextResponse.json({ ok: true });
  } catch {
    return jsonError("Unable to delete account.", 500);
  }
}
