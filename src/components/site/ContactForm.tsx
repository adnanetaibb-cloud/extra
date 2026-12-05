"use client";

import { useState } from "react";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";

export default function ContactForm({
  dict,
  waHref,
  email,
}: {
  dict: Record<string, string>;
  waHref: string;
  email: string;
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setState("error");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error);
      setState("done");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-[2rem] border border-sand-200 bg-white p-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-500/15 text-gold-500">
          <Icon name="check" className="h-8 w-8" />
        </span>
        <p className="font-display mt-5 text-2xl font-semibold text-clay-900">{dict["contact.success"]}</p>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
        >
          <WhatsAppGlyph className="h-4 w-4" /> WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <form onSubmit={onSubmit} className="rounded-[2rem] border border-sand-200 bg-white p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="ahd-label" htmlFor="c-name">{dict["contact.name"]} *</label>
            <input
              id="c-name"
              className="ahd-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="ahd-label" htmlFor="c-email">{dict["contact.email"]}</label>
            <input
              id="c-email"
              type="email"
              dir="ltr"
              className="ahd-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="ahd-label" htmlFor="c-phone">{dict["contact.phone"]}</label>
            <input
              id="c-phone"
              type="tel"
              dir="ltr"
              className="ahd-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="ahd-label" htmlFor="c-subject">{dict["contact.subject"]}</label>
            <input
              id="c-subject"
              className="ahd-input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="ahd-label" htmlFor="c-message">{dict["contact.message"]} *</label>
            <textarea
              id="c-message"
              rows={5}
              className="ahd-input"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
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
          {state === "loading" ? dict["cta.sending"] : dict["cta.send"]}
        </button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-white"
        >
          <WhatsAppGlyph className="h-4 w-4" /> WhatsApp
        </a>
        <a
          href={`mailto:${email}`}
          className="flex items-center justify-center gap-2 rounded-2xl border border-sand-300 px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-clay-800 transition-colors hover:border-gold-500"
        >
          <Icon name="mail" className="h-4 w-4" /> {dict["contact.emailUs"]}
        </a>
      </div>
    </div>
  );
}
