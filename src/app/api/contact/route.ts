import { NextResponse } from "next/server";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { contactSchema } from "@/lib/validation";
import { createContactMessage } from "@/lib/db/repositories";

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "public:contact", 8, 15 * 60 * 1000);
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Please complete all required fields.",
        400,
        parsed.error.flatten().fieldErrors
      );
    }

    const saved = await createContactMessage(parsed.data);
    return NextResponse.json(
      {
        message: "Thank you. Your inquiry has been received by the Valley Rush support team.",
        id: saved.id,
      },
      { status: 201 }
    );
  } catch {
    return jsonError("Unable to submit your message right now.", 500);
  }
}
