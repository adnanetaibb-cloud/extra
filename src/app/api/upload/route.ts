import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

/**
 * Image upload.
 * - If Supabase Storage env vars are present, files are pushed to Supabase Storage.
 * - Otherwise they are written to ./public/uploads and served by Next.js.
 *
 * Required env for Supabase Storage:
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_STORAGE_BUCKET
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ ok: false, error: "No file provided." }, { status: 400 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "agafay";
    const useSupabase = Boolean(supabaseUrl && supabaseKey);

    const urls: string[] = [];
    const now = new Date();
    const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;

    for (const file of files) {
      if (!ALLOWED.includes(file.type)) {
        return NextResponse.json(
          { ok: false, error: `Unsupported file type: ${file.type || "unknown"}` },
          { status: 400 },
        );
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { ok: false, error: "File too large (max 8 MB)." },
          { status: 413 },
        );
      }
      const ext = (path.extname(file.name) || ".jpg").toLowerCase().replace(/[^.a-z0-9]/g, "");
      const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      if (useSupabase) {
        const res = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${key}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${supabaseKey}`,
            "Content-Type": file.type || "application/octet-stream",
            "x-upsert": "true",
          },
          body: new Uint8Array(buffer),
        });
        if (!res.ok) {
          const text = await res.text();
          return NextResponse.json(
            { ok: false, error: `Supabase Storage error: ${text.slice(0, 200)}` },
            { status: 502 },
          );
        }
        urls.push(`${supabaseUrl}/storage/v1/object/public/${bucket}/${key}`);
      } else {
        const dir = path.join(process.cwd(), "public", "uploads", folder);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, path.basename(key)), buffer);
        urls.push(`/uploads/${key}`);
      }
    }

    return NextResponse.json({ ok: true, urls, url: urls[0], storage: useSupabase ? "supabase" : "local" });
  } catch (error) {
    console.error("POST /api/upload", error);
    return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
