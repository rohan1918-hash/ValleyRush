import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validation";
import { recordAuditLog, updateSiteSettings } from "@/lib/db/repositories";

export async function PATCH(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:settings", 30, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const body = await request.json();
    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid site settings.", 400);
    }

    const updated = await updateSiteSettings(parsed.data);
    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "SITE_SETTINGS_UPDATED",
      entityType: "site_settings",
      entityId: "default",
      details: updated.apkUrl
        ? `Updated website settings & official APK link (${updated.apkUrl})`
        : "Updated website settings",
    });

    return NextResponse.json({ settings: updated });
  } catch {
    return jsonError("Unable to update site settings.", 500);
  }
}
