"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import type { AdminField, AdminItem } from "./EntityManager";
import { cn, formatDate, formatDateTime, waLink, whatsappNumber } from "@/lib/utils";

const STATUSES = ["pending", "confirmed", "cancelled", "completed"] as const;

/* ------------------------------------------------------------------ */
export function LogoutButton({ label }: { label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/session", { method: "DELETE" });
        router.push("/admin/login");
        router.refresh();
      }}
      className="inline-flex items-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-sand-200/75 transition-colors hover:border-red-500 hover:text-red-400"
    >
      <Icon name="logout" className="h-4 w-4" /> {busy ? "…" : label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
async function uploadOne(file: File): Promise<string | null> {
  const data = new FormData();
  data.append("files", file);
  const res = await fetch("/api/upload", { method: "POST", body: data });
  const json = await res.json();
  if (!res.ok || !json.ok) throw new Error(json?.error ?? "Upload failed");
  return (json.url as string) ?? null;
}

function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">{label}</label>
      {value ? (
        <div className="relative mb-2">
          <img src={value} alt="" className="h-32 w-full rounded-xl object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-night-900/80 text-red-300"
            aria-label="remove"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      ) : null}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 px-4 py-3 text-xs font-semibold text-sand-200/70 hover:border-gold-500 hover:text-gold-400">
        <Icon name="upload" className="h-4 w-4" />
        {busy ? "…" : "Téléverser"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            setError("");
            try {
              const url = await uploadOne(file);
              if (url) onChange(url);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Erreur");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      <input className="admin-input mt-2" value={value} placeholder="https://… ou /images/…" onChange={(e) => onChange(e.target.value)} />
      {error && <p className="mt-1 text-[11px] text-red-400">{error}</p>}
      {hint && <p className="mt-1 text-[11px] text-sand-200/40">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function BookingsManager({
  initial,
  labels,
  whatsapp,
}: {
  initial: AdminItem[];
  labels: Record<string, string>;
  whatsapp: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [selected, setSelected] = useState<AdminItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((b) => {
      if (status !== "all" && b.status !== status) return false;
      if (!q) return true;
      return [b.reference, b.fullName, b.phone, b.email, b.itemTitle, b.date]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [items, query, status]);

  async function update(id: number, patch: Record<string, unknown>) {
    setItems((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    setSelected((s) => (s && s.id === id ? { ...s, ...patch } : s));
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    router.refresh();
  }

  const statusColor: Record<string, string> = {
    pending: "bg-gold-500/15 text-gold-300 border-gold-500/30",
    confirmed: "bg-[#25D366]/15 text-[#4ade80] border-[#25D366]/30",
    cancelled: "bg-red-500/15 text-red-300 border-red-500/30",
    completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-sand-100 sm:text-3xl">{labels.title}</h2>
          <p className="mt-1 text-sm text-sand-200/60">{labels.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sand-200/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.search ?? "Référence, nom, téléphone…"}
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 ps-9 pe-3 text-sm text-sand-100 placeholder:text-sand-200/35 focus:border-gold-500 focus:outline-none sm:w-64"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-sand-100 focus:border-gold-500 focus:outline-none"
          >
            <option value="all">{labels.allStatus ?? "Tous les statuts"}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {labels[`status_${s}`] ?? s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/12 p-12 text-center text-sm text-sand-200/50">
          {labels.empty ?? "Aucune réservation pour le moment."}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4 transition-colors hover:border-gold-500/40"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-white/10 bg-night-900 px-2 py-0.5 font-mono text-[11px] text-gold-400" dir="ltr">
                    {b.reference}
                  </span>
                  <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest", statusColor[b.status])}>
                    {labels[`status_${b.status}`] ?? b.status}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm font-bold text-sand-100">
                  {b.fullName} · <span className="font-normal text-sand-200/70">{b.itemTitle}</span>
                </p>
                <p className="mt-1 flex flex-wrap gap-x-4 text-[11px] text-sand-200/55">
                  <span className="inline-flex items-center gap-1">
                    <Icon name="calendar" className="h-3 w-3" /> {formatDate(b.date, "fr")} · {b.time}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Icon name="users" className="h-3 w-3" /> {b.adults} + {b.children}
                  </span>
                  <span className="inline-flex items-center gap-1" dir="ltr">
                    <Icon name="phone" className="h-3 w-3" /> {b.phone}
                  </span>
                  {b.email && <span className="inline-flex items-center gap-1"><Icon name="mail" className="h-3 w-3" /> {b.email}</span>}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={b.status}
                  onChange={(e) => update(b.id, { status: e.target.value })}
                  className="rounded-xl border border-white/10 bg-night-900 px-3 py-2 text-xs text-sand-100 focus:border-gold-500 focus:outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {labels[`status_${s}`] ?? s}
                    </option>
                  ))}
                </select>
                <a
                  href={waLink(
                    whatsappNumber(b.phone).startsWith("212") ? b.phone : b.phone,
                    `Bonjour ${b.fullName}, concernant votre demande ${b.reference} (${b.itemTitle}) chez Agafay Hamdan Desert :`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#4ade80] hover:bg-[#25D366] hover:text-white"
                  aria-label="WhatsApp"
                >
                  <WhatsAppGlyph className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelected(b)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-sand-200/70 hover:border-gold-500 hover:text-gold-400"
                  aria-label={labels.details ?? "Détails"}
                >
                  <Icon name="eye" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setItems((prev) => prev.filter((x) => x.id !== b.id));
                    fetch(`/api/admin/bookings/${b.id}`, { method: "DELETE" }).then(() => router.refresh());
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-sand-200/70 hover:border-red-500 hover:text-red-400"
                  aria-label={labels.delete ?? "Supprimer"}
                >
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-night-900/80 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-night-800 p-7" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-gold-400" dir="ltr">{selected.reference}</p>
                <h3 className="font-display mt-1 text-2xl font-semibold text-sand-100">{selected.fullName}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-sand-200/70 hover:border-gold-500">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              {[
                [labels.fItem ?? "Formule", selected.itemTitle],
                [labels.fType ?? "Type", selected.itemType],
                [labels.fDate ?? "Date", `${formatDate(selected.date, "fr")} · ${selected.time}`],
                [labels.fPeople ?? "Participants", `${selected.adults} adultes / ${selected.children} enfants`],
                [labels.fPhone ?? "Téléphone", selected.phone],
                ["E-mail", selected.email || "—"],
                [labels.fCreated ?? "Reçue le", formatDateTime(selected.createdAt, "fr")],
                ["Statut", labels[`status_${selected.status}`] ?? selected.status],
              ].map(([k, v]) => (
                <div key={String(k)}>
                  <dt className="text-[10px] font-bold uppercase tracking-widest text-sand-200/40">{k}</dt>
                  <dd className="mt-1 text-sand-100">{String(v)}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-widest text-sand-200/40">{labels.fMessage ?? "Message"}</dt>
                <dd className="mt-1 whitespace-pre-wrap text-sand-100">{selected.message || "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-widest text-sand-200/40">{labels.fNote ?? "Note interne"}</dt>
                <dd className="mt-1">
                  <textarea
                    rows={3}
                    className="admin-input"
                    defaultValue={selected.adminNote ?? ""}
                    onBlur={(e) => update(selected.id, { adminNote: e.target.value })}
                  />
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => update(selected.id, { status: s })}
                  className={cn(
                    "rounded-xl border px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors",
                    selected.status === s ? "border-gold-500 bg-gold-500 text-night-900" : "border-white/12 text-sand-200/70 hover:border-gold-500",
                  )}
                >
                  {labels[`status_${s}`] ?? s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function MessagesManager({ initial, labels }: { initial: AdminItem[]; labels: Record<string, string> }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);

  async function toggleRead(item: AdminItem) {
    const value = !item.isRead;
    setItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, isRead: value } : m)));
    await fetch(`/api/admin/messages/${item.id}/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ field: "isRead", value }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/8 pb-5">
        <h2 className="font-display text-2xl font-semibold text-sand-100 sm:text-3xl">{labels.title}</h2>
        <p className="mt-1 text-sm text-sand-200/60">{labels.subtitle}</p>
      </div>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/12 p-12 text-center text-sm text-sand-200/50">
          {labels.empty ?? "Boîte de réception vide."}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((m) => (
            <article
              key={m.id}
              className={cn(
                "rounded-2xl border p-5",
                m.isRead ? "border-white/8 bg-white/[0.02]" : "border-gold-500/30 bg-gold-500/[0.06]",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-900 font-display text-sm font-bold text-gold-300">
                    {String(m.name).slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-sand-100">
                      {m.name} {!m.isRead && <span className="ms-2 rounded-full bg-gold-500 px-2 py-0.5 text-[9px] font-bold uppercase text-night-900">new</span>}
                    </p>
                    <p className="text-[11px] text-sand-200/55">
                      {m.email || "—"} {m.phone ? `· ${m.phone}` : ""} · {formatDateTime(m.createdAt, "fr")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(m)}
                    className="rounded-xl border border-white/12 px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-sand-200/70 hover:border-gold-500"
                  >
                    {m.isRead ? labels.markUnread ?? "Non lu" : labels.markRead ?? "Marquer lu"}
                  </button>
                  {m.email && (
                    <a
                      href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject || "Agafay Hamdan Desert")}`}
                      className="rounded-xl border border-white/12 px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-sand-200/70 hover:border-gold-500"
                    >
                      {labels.reply ?? "Répondre"}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setItems((prev) => prev.filter((x) => x.id !== m.id));
                      fetch(`/api/admin/messages/${m.id}`, { method: "DELETE" }).then(() => router.refresh());
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-sand-200/70 hover:border-red-500 hover:text-red-400"
                    aria-label={labels.delete ?? "Supprimer"}
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {m.subject && <p className="mt-3 text-xs font-bold uppercase tracking-widest text-gold-400/80">{m.subject}</p>}
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-sand-200/80">{m.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function SettingsForm({
  settings,
  fields,
  labels,
  title,
  subtitle,
}: {
  settings: AdminItem;
  fields: AdminField[];
  labels: Record<string, string>;
  title: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<AdminItem>({ ...settings });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error ?? "Erreur");
      setMessage(labels.saved ?? "Enregistré ✓");
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-sand-100 sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-sand-200/60">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-xs font-bold uppercase tracking-widest text-night-900 hover:bg-gold-400 disabled:opacity-60"
        >
          <Icon name="check" className="h-4 w-4" /> {saving ? "…" : labels.save ?? "Enregistrer"}
        </button>
      </div>
      {message && <p className="rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-sm text-gold-300">{message}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className={cn(field.type === "textarea" || field.full ? "sm:col-span-2" : "")}>
            {field.type === "image" ? (
              <ImageField
                label={field.label}
                hint={field.hint}
                value={String(form[field.name] ?? "")}
                onChange={(v) => setForm({ ...form, [field.name]: v })}
              />
            ) : (
              <>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">{field.label}</label>
                {field.type === "textarea" ? (
                  <textarea
                    rows={field.rows ?? 4}
                    className="admin-input"
                    value={String(form[field.name] ?? "")}
                    placeholder={field.placeholder}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                  />
                ) : field.type === "switch" ? (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, [field.name]: !form[field.name] })}
                    className={cn("relative h-8 w-14 rounded-full transition-colors", form[field.name] ? "bg-[#25D366]" : "bg-white/15")}
                  >
                    <span className={cn("absolute top-1.5 h-5 w-5 rounded-full bg-white transition-all", form[field.name] ? "start-7" : "start-1.5")} />
                  </button>
                ) : (
                  <input
                    type={field.type === "number" ? "number" : "text"}
                    className="admin-input"
                    value={form[field.name] === null || form[field.name] === undefined ? "" : String(form[field.name])}
                    placeholder={field.placeholder}
                    dir={["whatsapp", "email", "mapEmbedUrl"].includes(field.name) ? "ltr" : undefined}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                  />
                )}
                {field.hint && <p className="mt-1 text-[11px] text-sand-200/40">{field.hint}</p>}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function ProfileForm({ user, labels }: { user: { email: string; name: string }; labels: Record<string, string> }) {
  const router = useRouter();
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/session", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const json = await res.json();
      setMessage({ ok: Boolean(json.ok), text: json.ok ? labels.saved ?? "Enregistré ✓" : json.error });
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "Erreur" });
    } finally {
      setBusy(false);
    }
  }

  async function changePassword() {
    setBusy(true);
    setMessage(null);
    if (passwords.newPassword !== passwords.confirm) {
      setMessage({ ok: false, text: labels.mismatch ?? "Les mots de passe ne correspondent pas." });
      setBusy(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }),
      });
      const json = await res.json();
      setMessage({ ok: Boolean(json.ok), text: json.ok ? labels.passwordChanged ?? "Mot de passe mis à jour ✓" : json.error });
      if (json.ok) setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
    } catch {
      setMessage({ ok: false, text: "Erreur" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/8 pb-5">
        <h2 className="font-display text-2xl font-semibold text-sand-100 sm:text-3xl">{labels.title}</h2>
        <p className="mt-1 text-sm text-sand-200/60">{labels.subtitle}</p>
      </div>

      {message && (
        <p className={cn("rounded-xl border px-4 py-3 text-sm", message.ok ? "border-gold-500/30 bg-gold-500/10 text-gold-300" : "border-red-500/30 bg-red-500/10 text-red-300")}>
          {message.text}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
          <h3 className="font-display text-xl font-semibold text-sand-100">{labels.account ?? "Compte"}</h3>
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">{labels.name ?? "Nom"}</label>
              <input className="admin-input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">E-mail</label>
              <input className="admin-input" dir="ltr" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
            </div>
            <button type="button" onClick={saveProfile} disabled={busy} className="w-full rounded-xl bg-gold-500 px-5 py-3 text-xs font-bold uppercase tracking-widest text-night-900 hover:bg-gold-400 disabled:opacity-60">
              {labels.save ?? "Enregistrer"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
          <h3 className="font-display text-xl font-semibold text-sand-100">{labels.password ?? "Mot de passe"}</h3>
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">{labels.current ?? "Actuel"}</label>
              <input type="password" className="admin-input" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">{labels.next ?? "Nouveau (min. 8)"}</label>
              <input type="password" className="admin-input" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">{labels.confirm ?? "Confirmer"}</label>
              <input type="password" className="admin-input" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
            </div>
            <button type="button" onClick={changePassword} disabled={busy} className="w-full rounded-xl border border-gold-500/40 px-5 py-3 text-xs font-bold uppercase tracking-widest text-gold-300 hover:bg-gold-500 hover:text-night-900 disabled:opacity-60">
              {labels.updatePassword ?? "Changer le mot de passe"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
