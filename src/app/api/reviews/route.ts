import { NextResponse } from "next/server";
import { db } from "@/db";
import { customerReviews } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim().slice(0, 120);
    const country = String(body.country ?? "").trim().slice(0, 80) || null;
    const comment = String(body.comment ?? "").trim().slice(0, 2000);
    const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));

    if (!name || !comment) {
      return NextResponse.json({ ok: false, error: "Name and comment are required." }, { status: 400 });
    }

    const [row] = await db
      .insert(customerReviews)
      .values({ name, country, comment, rating, approved: false, featured: false })
      .returning({ id: customerReviews.id });

    return NextResponse.json({ ok: true, id: row?.id ?? null, pending: true });
  } catch (error) {
    console.error("POST /api/reviews", error);
    return NextResponse.json({ ok: false, error: "Unable to save the review." }, { status: 500 });
  }
}
