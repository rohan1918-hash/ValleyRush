import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { adminContactUpdateSchema } from "@/lib/validation";
import { recordAuditLog, updateContactMessage } from "@/lib/db/repositories";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:messages", 40, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = adminContactUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid status update.", 400);
    }

    const updated = await updateContactMessage(id, parsed.data);
    if (!updated) return jsonError("Support message not found.", 404);

    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "SUPPORT_MESSAGE_UPDATED",
      entityType: "contact_message",
      entityId: id,
      details: `Marked support message from ${updated.email} as ${updated.status}`,
    });

    return NextResponse.json({ message: updated });
  } catch {
    return jsonError("Unable to update support message.", 500);
  }
}
