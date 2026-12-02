import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";
import {
  deleteCategory,
  findCategoryById,
  recordAuditLog,
  updateCategory,
} from "@/lib/db/repositories";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:categories", 40, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid category data.", 400);
    }

    const updated = await updateCategory(id, parsed.data);
    if (!updated) return jsonError("Category not found.", 404);

    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "CATEGORY_UPDATED",
      entityType: "category",
      entityId: updated.id,
      details: `Updated category "${updated.name}"`,
    });

    return NextResponse.json({ category: updated });
  } catch {
    return jsonError("Unable to update category.", 500);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:categories", 40, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  const { id } = await context.params;
  const existing = await findCategoryById(id);
  if (!existing) return jsonError("Category not found.", 404);

  await deleteCategory(id);
  await recordAuditLog({
    actorUserId: admin.id,
    actorEmail: admin.email,
    action: "CATEGORY_DELETED",
    entityType: "category",
    entityId: id,
    details: `Deleted category "${existing.name}" and its products`,
  });

  return NextResponse.json({ ok: true });
}
