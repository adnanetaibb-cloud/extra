"use client";

import { useMemo, useState } from "react";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export type BookingOption = { id: number; label: string; type: "activity" | "package" };

type Props = {
  dict: Record<string, string>;
  options: BookingOption[];
  initialType?: string;
  initialItem?: string;
  whatsappNumber: string;
  siteName: string;
  dark?: boolean;
};

type Result = { reference: string; whatsappUrl: string; itemTitle: string };

export default function BookingForm({
  dict,
  options,
  initialType,
  initialItem,
  whatsappNumber,
  siteName,
  dark = false,
}: Props) {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    itemType: initialType === "activity" ? "activity" : "package",
    itemTitle: initialItem ?? "",
    date: "",
    time: "16:00",
    adults: 1,
    children: 0,
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const grouped = useMemo(() => {
    return {
      activities: options.filter((o) => o.type === "activity"),
      packages: options.filter((o) => o.type === "package"),
    };
  }, [options]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    if (!form.fullName.trim() || !form.phone.trim() || !form.date || !form.itemTitle.trim()) {
      setStatus("error");
      setErrorMsg(dict["booking.required"]);
      return;
    }
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, siteName }),
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setStatus("error");
        setErrorMsg(data?.error ?? dict["booking.error"]);
        return;
      }
      setResult({
        reference: data.reference,
        whatsappUrl: data.whatsappUrl,
        itemTitle: form.itemTitle,
      });
      setStatus("idle");
      window.scrollTo({ top: window.scrollY - 80, behavior: "smooth" });
    } catch {
      setStatus("error");
      setErrorMsg(dict["booking.error"]);
    }
  }

  const card = dark
    ? "border-white/10 bg-white/[0.05] text-sand-100"
    : "border-sand-200 bg-white text-clay-900";
  const inputClass = dark
    ? "ahd-input border-white/15 bg-night-800/70 text-sand-100 placeholder:text-sand-200/40"
    : "ahd-input";
  const labelClass = dark ? "ahd-label !text-gold-400" : "ahd-label";

  if (result) {
    return (
      <div className={cn("rounded-[2rem] border p-8 text-center sm:p-12", card)}>
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-500/15 text-gold-500">
          <Icon name="check" className="h-8 w-8" />
        </span>
        <h3 className={cn("font-display mt-6 text-3xl font-semibold", dark ? "text-sand-100" : "text-clay-900")}>
          {dict["booking.success"]}
        </h3>
        <p className={cn("mt-3 text-sm", dark ? "text-sand-200/70" : "text-clay-700/80")}>
          {dict["booking.pendingNotice"]}
        </p>
        <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-dashed border-gold-500/50 bg-gold-500/5 px-6 py-5">
          <p className="tracking-luxe text-[10px] uppercase opacity-70">{dict["booking.reference"]}</p>
          <p className="font-display mt-2 text-2xl font-bold tracking-wider text-gold-500" dir="ltr">
            {result.reference}
          </p>
          <p className="mt-2 text-xs opacity-70">{result.itemTitle}</p>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-transform hover:scale-[1.02]"
          >
            <WhatsAppGlyph className="h-4 w-4" /> {dict["cta.whatsapp"]}
          </a>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setForm((f) => ({ ...f, fullName: "", phone: "", email: "", message: "", date: "" }));
            }}
            className={cn(
              "rounded-2xl border px-6 py-3.5 text-xs font-bold uppercase tracking-widest transition-colors",
              dark ? "border-white/20 hover:border-gold-500" : "border-sand-300 hover:border-gold-500",
            )}
          >
            {dict["booking.another"]}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn("rounded-[2rem] border p-6 sm:p-8", card)} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="fullName">
            {dict["booking.name"]} *
          </label>
          <input
            id="fullName"
            className={inputClass}
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            required
            autoComplete="name"
            placeholder="—"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">
            {dict["booking.phone"]} *
          </label>
          <input
            id="phone"
            type="tel"
            dir="ltr"
            className={inputClass}
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            required
            autoComplete="tel"
            placeholder="+212 6 00 00 00 00"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="email">
            {dict["booking.email"]}
          </label>
          <input
            id="email"
            type="email"
            dir="ltr"
            className={inputClass}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            autoComplete="email"
            placeholder="name@email.com"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="itemTitle">
            {dict["booking.item"]} *
          </label>
          <select
            id="itemTitle"
            className={inputClass}
            value={form.itemTitle}
            onChange={(e) => {
              const value = e.target.value;
              const match = options.find((o) => `${o.type}:${o.id}` === value);
              update("itemTitle", match ? match.label : value);
              if (match) update("itemType", match.type);
            }}
            required
          >
            <option value="">{dict["booking.item"]}…</option>
            {grouped.packages.length > 0 && (
              <optgroup label={dict["nav.packages"]}>
                {grouped.packages.map((o) => (
                  <option key={`p-${o.id}`} value={`package:${o.id}`}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            )}
            {grouped.activities.length > 0 && (
              <optgroup label={dict["nav.activities"]}>
                {grouped.activities.map((o) => (
                  <option key={`a-${o.id}`} value={`activity:${o.id}`}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            )}
            <option value={dict["booking.other"]}>{dict["booking.other"]}</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="date">
            {dict["booking.date"]} *
          </label>
          <input
            id="date"
            type="date"
            className={inputClass}
            value={form.date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => update("date", e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="time">
            {dict["booking.time"]} *
          </label>
          <input
            id="time"
            type="time"
            className={inputClass}
            value={form.time}
            onChange={(e) => update("time", e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="adults">
            {dict["booking.adults"]}
          </label>
          <input
            id="adults"
            type="number"
            min={1}
            max={100}
            className={inputClass}
            value={form.adults}
            onChange={(e) => update("adults", Math.max(1, Number(e.target.value) || 1))}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="children">
            {dict["booking.children"]}
          </label>
          <input
            id="children"
            type="number"
            min={0}
            max={100}
            className={inputClass}
            value={form.children}
            onChange={(e) => update("children", Math.max(0, Number(e.target.value) || 0))}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="message">
            {dict["booking.message"]}
          </label>
          <textarea
            id="message"
            rows={4}
            className={inputClass}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
          />
        </div>
      </div>

      {status === "error" && errorMsg && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gold-500 px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-night-900 transition-all hover:bg-gold-400 disabled:opacity-60"
      >
        {status === "loading" ? (
          dict["cta.sending"]
        ) : (
          <>
            {dict["booking.submit"]} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
          </>
        )}
      </button>
      <p className={cn("mt-4 text-center text-[11px] leading-relaxed", dark ? "text-sand-200/50" : "text-clay-600/70")}>
        {dict["booking.pendingNotice"]}
      </p>
    </form>
  );
}
