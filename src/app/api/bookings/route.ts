import { NextResponse } from "next/server";
import { db } from "@/db";
import { activities, bookings, packages } from "@/db/schema";
import { getSettings } from "@/lib/queries";
import { bookingReference, waLink, whatsappNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

function clean(value: unknown, max = 500): string {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const fullName = clean(body.fullName, 120);
    const phone = clean(body.phone, 40);
    const email = clean(body.email, 160) || null;
    const date = clean(body.date, 20);
    const time = clean(body.time, 10) || "16:00";
    const message = clean(body.message, 2000) || null;
    const adults = Math.max(1, Math.min(200, Number(body.adults) || 1));
    const children = Math.max(0, Math.min(200, Number(body.children) || 0));
    const itemTitle = clean(body.itemTitle, 200);
    const itemType = body.itemType === "activity" ? "activity" : "package";

    if (!fullName || !phone || !date || !itemTitle) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields: fullName, phone, date, itemTitle." },
        { status: 400 },
      );
    }
    if (!/^\+?[\d\s().-]{6,25}$/.test(phone)) {
      return NextResponse.json({ ok: false, error: "Invalid phone number." }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ ok: false, error: "Invalid date (YYYY-MM-DD)." }, { status: 400 });
    }

    // Resolve the selected activity / package id when it matches a known record.
    let itemId: number | null = null;
    const source = itemType === "activity" ? activities : packages;
    const candidates = await db.select().from(source);
    const match = candidates.find((row) =>
      [
        (row as Record<string, unknown>).titleFr,
        (row as Record<string, unknown>).titleEn,
        (row as Record<string, unknown>).titleAr,
        (row as Record<string, unknown>).slug,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase() === itemTitle.toLowerCase()),
    );
    if (match) itemId = match.id;

    const settings = await getSettings();
    const reference = bookingReference();

    await db.insert(bookings).values({
      reference,
      fullName,
      phone,
      email,
      itemType,
      itemId,
      itemTitle,
      date,
      time,
      adults,
      children,
      message,
      status: "pending",
    });

    const digits = whatsappNumber(phone).replace(/^212/, "");
    const waMessage =
      `Bonjour ${settings.siteName}, je viens d'envoyer une demande de réservation.\n\n` +
      `Référence : ${reference}\n` +
      `Formule : ${itemTitle}\n` +
      `Date : ${date} à ${time}\n` +
      `Participants : ${adults} adulte(s), ${children} enfant(s)\n` +
      `Nom : ${fullName}\n` +
      `Téléphone : ${phone.startsWith("+") ? phone : `+${digits}`}` +
      (message ? `\nMessage : ${message}` : "");
// Envoi notification email
try {
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'Agafay Hamdan Desert <onboarding@resend.dev>',
      to: ['agafayhamdandesert@gmail.com'],
      subject: `Nouvelle réservation - ${fullName} - ${itemTitle}`,
      html: `
        <h2>Nouvelle réservation !</h2>
        <p><b>Nom:</b> ${fullName}</p>
        <p><b>Téléphone:</b> ${phone}</p>
        <p><b>Email client:</b> ${email || 'Non fourni'}</p>
        <p><b>Activité / Pack:</b> ${itemTitle} (${itemType})</p>
        <p><b>Date:</b> ${date} à ${time}</p>
        <p><b>Personnes:</b> ${adults} adultes, ${children} enfants</p>
        <p><b>Message:</b> ${message || '-'}</p>
      `
    })
  });
} catch (e) {
  console.log('Email non envoyé', e);
}
    return NextResponse.json({
      ok: true,
      reference,
      status: "pending",
      whatsappUrl: waLink(settings.whatsapp, waMessage),
    });
  } catch (error) {
    console.error("POST /api/bookings", error);
    return NextResponse.json(
      { ok: false, error: "Unable to save the booking request. Please try again or contact us on WhatsApp." },
      { status: 500 },
    );
  }
}
