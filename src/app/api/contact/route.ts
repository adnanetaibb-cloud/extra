import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim().slice(0, 120);
    const email = String(body.email ?? "").trim().slice(0, 160) || null;
    const phone = String(body.phone ?? "").trim().slice(0, 40) || null;
    const subject = String(body.subject ?? "").trim().slice(0, 200) || null;
    const message = String(body.message ?? "").trim().slice(0, 4000);

    if (!name || !message) {
      return NextResponse.json({ ok: false, error: "Name and message are required." }, { status: 400 });
    }

    const [row] = await db
      .insert(contactMessages)
      .values({ name, email, phone, subject, message, isRead: false })
      .returning({ id: contactMessages.id });

    return NextResponse.json({ ok: true, id: row?.id ?? null });
  } catch (error) {
    console.error("POST /api/contact", error);
    return NextResponse.json({ ok: false, error: "Unable to save the message." }, { status: 500 });
  }
}
