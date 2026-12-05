import { createHmac, timingSafeEqual } from "crypto";
import { hashPassword, verifyPassword } from "./password";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";

export const SESSION_COOKIE = "ahd_session";
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "iissma42@gmail.com";

const SECRET =
  process.env.AUTH_SECRET ??
  process.env.NEXTAUTH_SECRET ??
  "agafay-hamdan-desert-development-secret-change-me";

/* ---------------- password hashing (scrypt, never plaintext) --------- */
export { hashPassword, verifyPassword };

/* ---------------- signed session cookie ------------------------------ */
function sign(value: string): string {
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

function b64url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

export function createSessionToken(payload: { id: number; email: string; name: string }): string {
  const body = b64url(JSON.stringify({ ...payload, iat: Date.now() }));
  return `${body}.${sign(body)}`;
}

export function readSessionToken(
  token?: string | null,
): { id: number; email: string; name: string } | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      id: number;
      email: string;
      name: string;
      iat: number;
    };
    if (!parsed?.id || !parsed?.email) return null;
    // 7 days lifetime
    if (Date.now() - parsed.iat > 7 * 24 * 60 * 60 * 1000) return null;
    return { id: parsed.id, email: parsed.email, name: parsed.name };
  } catch {
    return null;
  }
}

export type Session = { id: number; email: string; name: string };

export const getSession = cache(async (): Promise<Session | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const payload = readSessionToken(token);
  if (!payload) return null;
  // Verify the account still exists in the database.
  const rows = await db
    .select({ id: adminUsers.id, email: adminUsers.email, name: adminUsers.name })
    .from(adminUsers)
    .where(eq(adminUsers.id, payload.id))
    .limit(1);
  return rows[0] ?? null;
});

export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
    throw new Error("unauthorized");
  }
  return session;
}

export async function authenticate(email: string, password: string): Promise<Session | null> {
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.email, email.toLowerCase().trim())).limit(1);
  const user = rows[0];
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return { id: user.id, email: user.email, name: user.name };
}
