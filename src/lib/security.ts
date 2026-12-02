import "server-only";
import crypto from "node:crypto";
import { isIP } from "node:net";
import { getSessionSecret } from "./env";

const SCRYPT_KEYLEN = 64;

/** Hash a plaintext password using scrypt with a per-user 16-byte random salt. */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEYLEN, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

/** Verify a plaintext password against a stored scrypt hash in constant time. */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) return false;

  const expected = Buffer.from(hexDigest, "hex");
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, expected.length, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });

  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

/** Generate a cryptographically secure random token (hex). */
export function generateRandomToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("hex");
}

/** Compute SHA-256 hex digest for storing raw tokens safely in the database. */
export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

/** Sign a session token string with HMAC-SHA256 so forged cookies are rejected before DB lookup. */
export function signToken(token: string): string {
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(token)
    .digest("base64url");
  return `${token}.${sig}`;
}

/** Verify an HMAC-signed cookie value and return the inner token if valid. */
export function verifySignedToken(signedValue: string | undefined): string | null {
  if (!signedValue) return null;
  const dotIndex = signedValue.lastIndexOf(".");
  if (dotIndex <= 0) return null;

  const token = signedValue.slice(0, dotIndex);
  const sig = signedValue.slice(dotIndex + 1);
  if (!token || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(token)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  return token;
}

/** Extract client IP safely from proxy/Cloudflare/standard headers. */
export function getClientIp(request: Request): string {
  // Trust only single-address headers that the edge proxy should overwrite.
  // Do not use the first X-Forwarded-For value: clients can prepend spoofed IPs.
  for (const header of ["cf-connecting-ip", "x-real-ip"]) {
    const value = request.headers.get(header)?.trim();
    if (value && isIP(value)) return value;
  }
  // Deployments without a trusted proxy share one conservative rate-limit bucket.
  return "unknown";
}

/** Enforce same-origin requests on mutating API routes to defend against CSRF. */
export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Allow non-browser or same-site fetches lacking Origin only when Sec-Fetch-Site isn't cross-site.
    const fetchSite = request.headers.get("sec-fetch-site");
    return fetchSite !== "cross-site";
  }
  try {
    const parsedOrigin = new URL(origin);
    const requestUrl = new URL(request.url);
    if (parsedOrigin.origin === requestUrl.origin) return true;

    const host = request.headers.get("host")?.trim();
    if (host && parsedOrigin.host === host && parsedOrigin.protocol === requestUrl.protocol) {
      return true;
    }

    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    if (
      forwardedHost &&
      parsedOrigin.host === forwardedHost &&
      (!forwardedProto || parsedOrigin.protocol === `${forwardedProto}:`)
    ) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

/** Strip control chars and angle brackets to harden stored plain text against XSS. */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

/** Validate that a URL uses only http(s) or a safe local relative path. */
export function isSafeUrlOrPath(value: string, allowRelative = true): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Convert any string into a clean URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
