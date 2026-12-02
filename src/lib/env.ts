import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

function resolveSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (
    fromEnv &&
    fromEnv.length >= 32 &&
    !/(replace-with|change-me|example)/i.test(fromEnv)
  ) {
    return fromEnv;
  }

  // Every production instance must share an explicitly configured secret.
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable must be at least 32 characters in production.");
  }

  // Local development fallback: persist a random secret inside ./data/.session-secret
  const dataDir = path.join(process.cwd(), "data");
  const secretPath = path.join(dataDir, ".session-secret");
  try {
    if (fs.existsSync(secretPath)) {
      const stored = fs.readFileSync(secretPath, "utf-8").trim();
      if (stored.length >= 32) return stored;
    }
    fs.mkdirSync(dataDir, { recursive: true });
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
    return generated;
  } catch {
    return crypto.createHash("sha256").update(process.cwd()).digest("hex");
  }
}

let cachedSecret: string | null = null;

export function getSessionSecret(): string {
  if (!cachedSecret) {
    cachedSecret = resolveSessionSecret();
  }
  return cachedSecret;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function getDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : undefined;
}
