import { NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { enforceCsrfAndRateLimit, jsonError } from "@/lib/api-utils";
import { requireAdminUser } from "@/lib/auth";
import { recordAuditLog } from "@/lib/db/repositories";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

function detectImageType(buffer: Buffer): { ext: "jpg" | "png" | "webp"; mime: string } | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

async function uploadToSupabaseStorage(
  buffer: Buffer,
  fileName: string,
  mime: string
): Promise<string | null> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim()?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "valley-rush-media";

  if (!supabaseUrl || !serviceKey) return null;

  const endpoint = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": mime,
      "x-upsert": "true",
    },
    body: new Uint8Array(buffer),
    signal: AbortSignal.timeout(8_000),
  });

  if (!res.ok) {
    throw new Error(`Supabase Storage upload failed with HTTP ${res.status}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`;
}

export async function POST(request: Request) {
  const blocked = await enforceCsrfAndRateLimit(request, "admin:upload", 30, 15 * 60 * 1000);
  if (blocked) return blocked;

  const admin = await requireAdminUser();
  if (!admin) return jsonError("Administrator access required.", 403);

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return jsonError("No image file was provided.", 400);
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return jsonError("Image must be larger than 0 bytes and under 5 MB.", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detected = detectImageType(buffer);
    if (!detected) {
      return jsonError("Only valid JPG, PNG, or WebP images are supported.", 400);
    }

    const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${detected.ext}`;

    // Prefer Supabase Storage when configured for durable serverless uploads
    const remoteUrl = await uploadToSupabaseStorage(buffer, fileName, detected.mime);
    let url = remoteUrl;

    if (!url) {
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadsDir, { recursive: true });
      await fs.writeFile(path.join(uploadsDir, fileName), buffer);
      url = `/uploads/${fileName}`;
    }

    await recordAuditLog({
      actorUserId: admin.id,
      actorEmail: admin.email,
      action: "IMAGE_UPLOADED",
      entityType: "media",
      entityId: fileName,
      details: `Uploaded ${file.name} -> ${url}`,
    });

    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("Image upload error:", error);
    return jsonError(
      "Unable to upload image. Configure SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY or paste a direct HTTPS image URL.",
      500
    );
  }
}
