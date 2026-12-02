import "server-only";
import { cookies } from "next/headers";
import { generateRandomToken, sha256Hex, signToken, verifySignedToken } from "./security";
import {
  deleteSessionByTokenHash,
  findUserBySessionTokenHash,
  insertSession,
} from "./db/repositories";
import type { PublicUser } from "./db/types";

export const SESSION_COOKIE_NAME = "vr_session";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

export async function createUserSession(userId: string, rememberMe = false): Promise<void> {
  const rawToken = generateRandomToken(32);
  const tokenHash = sha256Hex(rawToken);
  const maxAgeMs = rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS;
  const expiresAt = new Date(Date.now() + maxAgeMs);

  await insertSession(userId, tokenHash, expiresAt.toISOString());

  const signed = signToken(rawToken);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  try {
    const cookieStore = await cookies();
    const signedCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!signedCookie) return null;

    const rawToken = verifySignedToken(signedCookie);
    if (!rawToken) return null;

    const tokenHash = sha256Hex(rawToken);
    return await findUserBySessionTokenHash(tokenHash);
  } catch {
    return null;
  }
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const signedCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (signedCookie) {
    const rawToken = verifySignedToken(signedCookie);
    if (rawToken) {
      await deleteSessionByTokenHash(sha256Hex(rawToken));
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAuthenticatedUser(): Promise<PublicUser | null> {
  return getCurrentUser();
}

export async function requireAdminUser(): Promise<PublicUser | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return null;
  }
  return user;
}
