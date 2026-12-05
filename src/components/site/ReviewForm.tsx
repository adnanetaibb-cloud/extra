"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export default function ReviewForm({ dict }: { dict: Record<string, string> }) {
  const [form, setForm] = useState({ name: "", country: "", rating: 5, comment: "" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) {
      setState("error");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error);
      setState("done");
    } catch {
      setState("error");
    } finally {
      if (state !== "done") setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-[2rem] border border-sand-200 bg-white p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-500/15 text-gold-500">
          <Icon name="check" className="h-7 w-7" />
        </span>
        <p className="font-display mt-4 text-2xl font-semibold text-clay-900">{dict["review.success"]}</p>
        <p className="mt-2 text-xs uppercase tracking-widest text-clay-600">{dict["review.pending"]}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[2rem] border border-sand-200 bg-white p-6 sm:p-8">
      <h3 className="font-display text-2xl font-semibold text-clay-900">{dict["review.form.title"]}</h3>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="ahd-label" htmlFor="r-name">{dict["review.form.name"]} *</label>
          <input
            id="r-name"
            className="ahd-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="ahd-label" htmlFor="r-country">{dict["review.form.country"]}</label>
          <input
            id="r-country"
            className="ahd-input"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <span className="ahd-label">{dict["review.form.rating"]}</span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`${value}`}
                onClick={() => setForm({ ...form, rating: value })}
                className={cn(
                  "transition-transform hover:scale-110",
                  value <= form.rating ? "text-gold-500" : "text-sand-300",
                )}
              >
                <Icon name="star" className={cn("h-7 w-7", value <= form.rating && "fill-gold-500")} />
              </button>
            ))}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="ahd-label" htmlFor="r-comment">{dict["review.form.comment"]} *</label>
          <textarea
            id="r-comment"
            rows={4}
            className="ahd-input"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            required
          />
        </div>
      </div>
      {state === "error" && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {dict["booking.error"]}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "loading"}
        className="mt-6 w-full rounded-2xl bg-clay-900 px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-sand-100 transition-colors hover:bg-clay-800 disabled:opacity-60"
      >
        {state === "loading" ? dict["cta.sending"] : dict["review.form.submit"]}
      </button>
    </form>
  );
}
