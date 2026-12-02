import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { adminUserUpdateSchema } from "@/lib/validation";
import {
  findUserById,
  recordAuditLog,
  updateUserAdminFields,
} from "@/lib/db/repositories";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:users", 40, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const { id } = await context.params;
    if (id === admin.id) {
      return jsonError("You cannot modify your own administrator status or role.", 400);
    }

    const body = await request.json();
    const parsed = adminUserUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid user update.", 400);
    }

    const target = await findUserById(id);
    if (!target) return jsonError("User not found.", 404);

    const updated = await updateUserAdminFields(id, parsed.data);
    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "USER_STATUS_UPDATED",
      entityType: "user",
      entityId: id,
      details: `Updated ${target.email}: status=${updated?.status}, role=${updated?.role}`,
    });

    return NextResponse.json({ user: updated });
  } catch {
    return jsonError("Unable to update user.", 500);
  }
}
