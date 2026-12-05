import { NextResponse } from "next/server";
import { SESSION_COOKIE, getSession, hashPassword, verifyPassword } from "@/lib/auth";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, user: null }, { status: 401 });
  return NextResponse.json({ ok: true, user: session });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json()) as { name?: string; email?: string };
    const updates: Record<string, string> = {};
    if (body.name?.trim()) updates.name = body.name.trim().slice(0, 120);
    if (body.email?.trim()) updates.email = body.email.trim().toLowerCase();
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ ok: false, error: "Rien à mettre à jour." }, { status: 400 });
    }
    await db.update(adminUsers).set({ ...updates, updatedAt: new Date() }).where(eq(adminUsers.id, session.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PUT /api/auth/session", error);
    return NextResponse.json({ ok: false, error: "Mise à jour impossible." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json()) as { currentPassword?: string; newPassword?: string };
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, session.id)).limit(1);
    const user = rows[0];
    if (!user) return NextResponse.json({ ok: false, error: "Compte introuvable." }, { status: 404 });
    if (!verifyPassword(String(body.currentPassword ?? ""), user.passwordHash)) {
      return NextResponse.json({ ok: false, error: "Mot de passe actuel incorrect." }, { status: 403 });
    }
    const next = String(body.newPassword ?? "");
    if (next.length < 8) {
      return NextResponse.json(
        { ok: false, error: "Le nouveau mot de passe doit contenir au moins 8 caractères." },
        { status: 400 },
      );
    }
    await db
      .update(adminUsers)
      .set({ passwordHash: hashPassword(next), updatedAt: new Date() })
      .where(eq(adminUsers.id, session.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/auth/session", error);
    return NextResponse.json({ ok: false, error: "Changement de mot de passe impossible." }, { status: 500 });
  }
}
