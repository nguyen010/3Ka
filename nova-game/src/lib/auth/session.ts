import { cookies } from "next/headers";
import { signSessionToken, verifySessionToken } from "@/lib/auth/crypto";
import { getDb, toPublicUser } from "@/lib/database/store";
import type { UserPublic, UserRecord } from "@/types";

export const SESSION_COOKIE_NAME = "3kgame_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

export async function setSessionCookie(user: UserRecord): Promise<void> {
  const token = signSessionToken({
    uid: user.id,
    role: user.role,
    exp: Date.now() + SESSION_MAX_AGE_SEC * 1000,
  });
  const isSecure =
    process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true";
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const isSecure =
    process.env.VERCEL === "1" || process.env.COOKIE_SECURE === "true";
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUserRecord(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.uid && u.isActive);
  return user ?? null;
}

export async function getCurrentUser(): Promise<UserPublic | null> {
  const user = await getCurrentUserRecord();
  return user ? toPublicUser(user) : null;
}

export async function requireAdmin(): Promise<UserRecord | null> {
  const user = await getCurrentUserRecord();
  if (!user || user.role !== "ADMIN") return null;
  return user;
}
