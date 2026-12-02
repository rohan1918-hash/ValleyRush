import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { categorySchema } from "@/lib/validation";
import { createCategory, recordAuditLog } from "@/lib/db/repositories";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:categories", 40, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid category data.", 400);
    }

    const category = await createCategory(parsed.data);
    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "CATEGORY_CREATED",
      entityType: "category",
      entityId: category.id,
      details: `Created category "${category.name}"`,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return jsonError("Unable to create category.", 500);
  }
}
