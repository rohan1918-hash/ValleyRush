import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { productSchema } from "@/lib/validation";
import {
  createProduct,
  findCategoryById,
  recordAuditLog,
} from "@/lib/db/repositories";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:products", 60, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid product data.", 400);
    }

    const category = await findCategoryById(parsed.data.categoryId);
    if (!category) {
      return jsonError("Selected category does not exist.", 400);
    }

    const product = await createProduct(parsed.data);
    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "PRODUCT_CREATED",
      entityType: "product",
      entityId: product.id,
      details: `Created product "${product.name}"`,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Admin create product error:", error);
    return jsonError("Unable to create product.", 500);
  }
}
