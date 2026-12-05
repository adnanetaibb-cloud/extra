import { NextResponse } from "next/server";
import { SESSION_COOKIE, authenticate, createSessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: "E-mail et mot de passe requis." }, { status: 400 });
    }

    const session = await authenticate(email, password);
    if (!session) {
      return NextResponse.json({ ok: false, error: "Identifiants incorrects." }, { status: 401 });
    }

    const token = createSessionToken(session);
    const response = NextResponse.json({ ok: true, user: session });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error("POST /api/auth/login", error);
    return NextResponse.json({ ok: false, error: "Erreur de connexion." }, { status: 500 });
  }
}
