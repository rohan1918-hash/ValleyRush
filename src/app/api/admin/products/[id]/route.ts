import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { productSchema } from "@/lib/validation";
import {
  deleteProduct,
  findCategoryById,
  findProductById,
  recordAuditLog,
  updateProduct,
} from "@/lib/db/repositories";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:products", 60, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid product data.", 400);
    }

    const category = await findCategoryById(parsed.data.categoryId);
    if (!category) {
      return jsonError("Selected category does not exist.", 400);
    }

    const updated = await updateProduct(id, parsed.data);
    if (!updated) return jsonError("Product not found.", 404);

    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "PRODUCT_UPDATED",
      entityType: "product",
      entityId: updated.id,
      details: `Updated product "${updated.name}"`,
    });

    return NextResponse.json({ product: updated });
  } catch {
    return jsonError("Unable to update product.", 500);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:products", 60, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  const { id } = await context.params;
  const existing = await findProductById(id);
  if (!existing) return jsonError("Product not found.", 404);

  await deleteProduct(id);
  await recordAuditLog({
    actorUserId: admin.id,
    actorEmail: admin.email,
    action: "PRODUCT_DELETED",
    entityType: "product",
    entityId: id,
    details: `Deleted product "${existing.name}"`,
  });

  return NextResponse.json({ ok: true });
}
