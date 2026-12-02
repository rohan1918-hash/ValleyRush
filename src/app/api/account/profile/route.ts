import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAuthenticatedUser } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validation";
import { findUserByEmail, updateUserProfile } from "@/lib/db/repositories";

export async function PATCH(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "account:profile", 20, 15 * 60 * 1000);
  if (blocked) return blocked;

  const user = await requireAuthenticatedUser();
  if (!user) return jsonError("Authentication required.", 401);

  try {
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid profile data.", 400);
    }

    const existingWithEmail = await findUserByEmail(parsed.data.email);
    if (existingWithEmail && existingWithEmail.id !== user.id) {
      return jsonError("That email address is already in use by another account.", 409);
    }

    const updated = await updateUserProfile(user.id, parsed.data);
    return NextResponse.json({ user: updated });
  } catch {
    return jsonError("Unable to update profile.", 500);
  }
}
