import { NextResponse } from "next/server";
import { asc, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/db";
import { getSession } from "@/lib/auth";
import { getDashboardStats } from "@/lib/queries";
import { slugify } from "@/lib/utils";
import {
  activities,
  bookings,
  contactMessages,
  customerReviews,
  faqs,
  foodCategories,
  foodItems,
  galleryImages,
  homeSections,
  packageActivities,
  packages,
  websiteSettings,
} from "@/db/schema";

export const dynamic = "force-dynamic";

// Every read/write on this route requires an authenticated administrator (checked server-side).
const ENTITIES: Record<string, { table: any; labelField?: string }> = {
  activities: { table: activities, labelField: "titleFr" },
  packages: { table: packages, labelField: "titleFr" },
  "food-categories": { table: foodCategories, labelField: "nameFr" },
  "food-items": { table: foodItems, labelField: "nameFr" },
  gallery: { table: galleryImages, labelField: "titleFr" },
  reviews: { table: customerReviews },
  sections: { table: homeSections, labelField: "titleFr" },
  faqs: { table: faqs, labelField: "questionFr" },
  bookings: { table: bookings },
  messages: { table: contactMessages },
  settings: { table: websiteSettings },
};

type Ctx = { params: Promise<{ path: string[] }> };

async function guard() {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  return null;
}

function sanitize(table: any, body: Record<string, unknown>) {
  const columns = getTableColumns(table) as Record<string, any>;
  const payload: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (!columns[key]) continue;
    if (key === "id" || key === "createdAt" || key === "updatedAt") continue;
    const dataType = columns[key].dataType as string;
    if (dataType === "number") {
      if (value === "" || value === null || value === undefined) payload[key] = null;
      else {
        const num = Number(value);
        payload[key] = Number.isFinite(num) ? num : null;
      }
    } else if (dataType === "boolean") {
      payload[key] = Boolean(value);
    } else if (dataType === "json") {
      payload[key] = value ?? [];
    } else if (dataType === "date") {
      payload[key] = value instanceof Date ? value : value ? new Date(String(value)) : new Date();
    } else {
      payload[key] = value === undefined ? "" : value;
    }
  }
  return payload;
}

async function nextSortOrder(table: any): Promise<number> {
  const columns = getTableColumns(table) as Record<string, any>;
  if (!columns.sortOrder) return 0;
  const rows: Array<{ max: number | null }> = await db
    .select({ max: sql<number | null>`max(${columns.sortOrder})` })
    .from(table);
  return Number(rows[0]?.max ?? -1) + 1;
}

export async function GET(_request: Request, { params }: Ctx) {
  const denied = await guard();
  if (denied) return denied;
  const path = (await params).path ?? [];
  const [entity, id] = path;

  try {
    if (entity === "stats") return NextResponse.json({ ok: true, stats: await getDashboardStats() });
    const config = ENTITIES[entity];
    if (!config) return NextResponse.json({ ok: false, error: "Unknown entity." }, { status: 404 });

    if (entity === "settings") {
      const rows = await db.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).limit(1);
      return NextResponse.json({ ok: true, data: rows[0] ?? null });
    }

    const columns = getTableColumns(config.table) as Record<string, any>;
    const order = columns.sortOrder
      ? [asc(columns.sortOrder), asc(columns.id)]
      : columns.createdAt
        ? [desc(columns.createdAt)]
        : [asc(columns.id)];

    if (id) {
      const rows = await db.select().from(config.table).where(eq(columns.id, Number(id))).limit(1);
      return NextResponse.json({ ok: true, data: rows[0] ?? null });
    }

    const rows = await db.select().from(config.table).orderBy(...order);

    if (entity === "packages") {
      const links = await db.select().from(packageActivities).orderBy(asc(packageActivities.sortOrder));
      const acts = await db.select().from(activities);
      const byId = new Map(acts.map((a) => [a.id, a]));
      return NextResponse.json({
        ok: true,
        data: rows.map((pkg: any) => ({
          ...pkg,
          activityIds: links.filter((l) => l.packageId === pkg.id).map((l) => l.activityId),
          includedActivities: links
            .filter((l) => l.packageId === pkg.id)
            .map((l) => byId.get(l.activityId))
            .filter(Boolean),
        })),
      });
    }

    return NextResponse.json({ ok: true, data: rows });
  } catch (error) {
    console.error("GET /api/admin", error);
    return NextResponse.json({ ok: false, error: "Read failed." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: Ctx) {
  const denied = await guard();
  if (denied) return denied;
  const path = (await params).path ?? [];
  const [entity, id, action] = path;
  const config = ENTITIES[entity];
  if (!config) return NextResponse.json({ ok: false, error: "Unknown entity." }, { status: 404 });

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  try {
    if (action === "move" && id) {
      const columns = getTableColumns(config.table) as Record<string, any>;
      const rows: any[] = await db
        .select()
        .from(config.table)
        .orderBy(asc(columns.sortOrder ?? columns.id), asc(columns.id));
      const index = rows.findIndex((r) => String(r.id) === String(id));
      const target = body.direction === "up" ? index - 1 : index + 1;
      if (index < 0 || target < 0 || target >= rows.length) {
        return NextResponse.json({ ok: false, error: "Cannot move further." }, { status: 400 });
      }
      const reordered = [...rows];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      for (const [i, row] of reordered.entries()) {
        await db.update(config.table).set({ sortOrder: i }).where(eq(columns.id, row.id));
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle" && id) {
      const field = String(body.field ?? "active");
      const columns = getTableColumns(config.table) as Record<string, any>;
      if (!columns[field]) return NextResponse.json({ ok: false, error: "Unknown field." }, { status: 400 });
      const rows: any[] = await db.select().from(config.table).where(eq(columns.id, Number(id))).limit(1);
      if (!rows[0]) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
      const nextValue = body.value !== undefined ? Boolean(body.value) : !Boolean(rows[0][field]);
      await db
        .update(config.table)
        .set({ [field]: nextValue, ...(columns.updatedAt ? { updatedAt: new Date() } : {}) })
        .where(eq(columns.id, Number(id)));
      return NextResponse.json({ ok: true, value: nextValue });
    }

    const columns = getTableColumns(config.table) as Record<string, any>;
    const payload = sanitize(config.table, body);

    if (entity === "settings") {
      const rows = await db.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).limit(1);
      if (rows[0]) {
        const [updated] = await db
          .update(websiteSettings)
          .set({ ...payload, updatedAt: new Date() })
          .where(eq(websiteSettings.id, 1))
          .returning();
        return NextResponse.json({ ok: true, data: updated });
      }
      const [created] = await db.insert(websiteSettings).values({ ...payload, id: 1 } as any).returning();
      return NextResponse.json({ ok: true, data: created });
    }

    if (columns.slug && !payload.slug) {
      const base = String(payload[config.labelField ?? ""] ?? payload.titleFr ?? payload.nameFr ?? "item");
      payload.slug = slugify(base);
    }
    if (columns.sortOrder && payload.sortOrder === undefined) {
      payload.sortOrder = await nextSortOrder(config.table);
    }
    if (entity === "packages" && payload.price && payload.promoPrice) {
      const price = Number(payload.price);
      const promo = Number(payload.promoPrice);
      payload.discount = promo > 0 && promo < price ? Math.round(((price - promo) / price) * 100) : null;
    }

    const createdRows = (await db
      .insert(config.table)
      .values(payload as any)
      .returning()) as unknown as any[];
    const created = createdRows[0];

    if (entity === "packages" && Array.isArray(body.activityIds)) {
      await db.delete(packageActivities).where(eq(packageActivities.packageId, created.id));
      const ids = (body.activityIds as unknown[]).map((v) => Number(v)).filter(Boolean);
      for (const [index, activityId] of ids.entries()) {
        await db.insert(packageActivities).values({ packageId: created.id, activityId, sortOrder: index });
      }
    }

    return NextResponse.json({ ok: true, data: created });
  } catch (error) {
    console.error("POST /api/admin", error);
    return NextResponse.json({ ok: false, error: "Create failed." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Ctx) {
  const denied = await guard();
  if (denied) return denied;
  const path = (await params).path ?? [];
  const [entity, id] = path;
  const config = ENTITIES[entity];
  if (!config) return NextResponse.json({ ok: false, error: "Unknown entity." }, { status: 404 });

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  try {
    if (entity === "settings" || !id) {
      const payload = sanitize(websiteSettings, body);
      const rows = await db.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).limit(1);
      if (entity !== "settings" && !id) {
        return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
      }
      if (rows[0]) {
        const [updated] = await db
          .update(websiteSettings)
          .set({ ...payload, updatedAt: new Date() })
          .where(eq(websiteSettings.id, 1))
          .returning();
        return NextResponse.json({ ok: true, data: updated });
      }
      const [created] = await db.insert(websiteSettings).values({ ...payload, id: 1 } as any).returning();
      return NextResponse.json({ ok: true, data: created });
    }

    const columns = getTableColumns(config.table) as Record<string, any>;
    const payload = sanitize(config.table, body);

    if (entity === "packages") {
      const price = payload.price !== undefined ? Number(payload.price) : null;
      const promo = payload.promoPrice !== undefined ? Number(payload.promoPrice) : null;
      if (price && promo) {
        payload.discount = promo > 0 && promo < price ? Math.round(((price - promo) / price) * 100) : null;
      }
    }
    if (columns.updatedAt) payload.updatedAt = new Date();

    const [updated] = await db
      .update(config.table)
      .set(payload as any)
      .where(eq(columns.id, Number(id)))
      .returning();
    if (!updated) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });

    if (entity === "packages" && Array.isArray(body.activityIds)) {
      await db.delete(packageActivities).where(eq(packageActivities.packageId, Number(id)));
      const ids = (body.activityIds as unknown[]).map((v) => Number(v)).filter(Boolean);
      for (const [index, activityId] of ids.entries()) {
        await db.insert(packageActivities).values({ packageId: Number(id), activityId, sortOrder: index });
      }
    }

    return NextResponse.json({ ok: true, data: updated });
  } catch (error) {
    console.error("PUT /api/admin", error);
    return NextResponse.json({ ok: false, error: "Update failed." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await guard();
  if (denied) return denied;
  const path = (await params).path ?? [];
  const [entity, id] = path;
  const config = ENTITIES[entity];
  if (!config) return NextResponse.json({ ok: false, error: "Unknown entity." }, { status: 404 });
  if (!id) return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  if (entity === "settings") {
    return NextResponse.json({ ok: false, error: "Settings cannot be deleted." }, { status: 400 });
  }

  try {
    const columns = getTableColumns(config.table) as Record<string, any>;
    await db.delete(config.table).where(eq(columns.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin", error);
    return NextResponse.json({ ok: false, error: "Delete failed." }, { status: 500 });
  }
}
