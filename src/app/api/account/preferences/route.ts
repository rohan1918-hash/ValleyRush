import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAuthenticatedUser } from "@/lib/auth";
import { updatePreferencesSchema } from "@/lib/validation";
import { updateUserPreferences } from "@/lib/db/repositories";

export async function PATCH(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "account:prefs", 30, 15 * 60 * 1000);
  if (blocked) return blocked;

  const user = await requireAuthenticatedUser();
  if (!user) return jsonError("Authentication required.", 401);

  try {
    const body = await request.json();
    const parsed = updatePreferencesSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid preference settings.", 400);
    }

    const updated = await updateUserPreferences(user.id, parsed.data);
    return NextResponse.json({ user: updated });
  } catch {
    return jsonError("Unable to save preferences.", 500);
  }
}
