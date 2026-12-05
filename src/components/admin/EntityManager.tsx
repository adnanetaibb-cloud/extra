"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export type AdminField = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "switch" | "image" | "images" | "select" | "multiselect" | "date";
  options?: Array<{ value: string | number; label: string }>;
  placeholder?: string;
  rows?: number;
  hint?: string;
  half?: boolean;
  full?: boolean;
};

export type AdminItem = Record<string, any>;

async function uploadFiles(files: FileList | File[]): Promise<string[]> {
  const data = new FormData();
  for (const file of Array.from(files)) data.append("files", file);
  const res = await fetch("/api/upload", { method: "POST", body: data });
  const json = await res.json();
  if (!res.ok || !json.ok) throw new Error(json?.error ?? "Upload failed");
  return (json.urls ?? []) as string[];
}

export default function EntityManager({
  entity,
  title,
  subtitle,
  initialItems,
  fields,
  columns,
  titleField,
  imageField,
  sortable = true,
  toggleField = "active",
  labels,
  emptyText,
}: {
  entity: string;
  title: string;
  subtitle?: string;
  initialItems: AdminItem[];
  fields: AdminField[];
  columns: string[];
  titleField: string;
  imageField?: string;
  sortable?: boolean;
  toggleField?: string | null;
  labels: Record<string, string>;
  emptyText?: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<AdminItem[]>(initialItems);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "on" | "off">("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AdminItem>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<AdminItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (toggleField && statusFilter !== "all") {
        const on = Boolean(item[toggleField]);
        if (statusFilter === "on" && !on) return false;
        if (statusFilter === "off" && on) return false;
      }
      if (!q) return true;
      return Object.values(item).some((v) =>
        typeof v === "string" || typeof v === "number" ? String(v).toLowerCase().includes(q) : false,
      );
    });
  }, [items, query, statusFilter, toggleField]);

  function create() {
    const blank: AdminItem = {};
    fields.forEach((f) => {
      if (f.type === "switch") blank[f.name] = true;
      else if (f.type === "images" || f.type === "multiselect") blank[f.name] = [];
      else if (f.type === "number") blank[f.name] = "";
      else blank[f.name] = "";
    });
    setForm(blank);
    setError("");
    setOpen(true);
  }

  function edit(item: AdminItem) {
    const next: AdminItem = { ...item };
    fields.forEach((f) => {
      if (f.type === "images" && !Array.isArray(next[f.name])) next[f.name] = [];
      if (f.type === "multiselect" && !Array.isArray(next[f.name])) next[f.name] = [];
      if (next[f.name] === null || next[f.name] === undefined) {
        next[f.name] = f.type === "switch" ? false : f.type === "multiselect" || f.type === "images" ? [] : "";
      }
    });
    setForm(next);
    setError("");
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const isNew = !form.id;
      const payload: AdminItem = { ...form };
      if (payload.images && Array.isArray(payload.images) && !payload.image) {
        payload.image = payload.images[0] ?? null;
      }
      const res = await fetch(isNew ? `/api/admin/${entity}` : `/api/admin/${entity}/${form.id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error ?? "Save failed");
      const saved: AdminItem = { ...json.data, ...(payload.activityIds ? { activityIds: payload.activityIds } : {}) };
      setItems((prev) => (isNew ? [...prev, saved] : prev.map((i) => (i.id === saved.id ? { ...i, ...saved } : i))));
      setOpen(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: AdminItem, field: string) {
    const value = !Boolean(item[field]);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, [field]: value } : i)));
    await fetch(`/api/admin/${entity}/${item.id}/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ field, value }),
    });
    router.refresh();
  }

  async function move(item: AdminItem, direction: "up" | "down") {
    const index = items.findIndex((i) => i.id === item.id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    await fetch(`/api/admin/${entity}/${item.id}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ direction }),
    });
    router.refresh();
  }

  async function remove(item: AdminItem) {
    const res = await fetch(`/api/admin/${entity}/${item.id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json?.error ?? "Delete failed");
      setToDelete(null);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setToDelete(null);
    router.refresh();
  }

  function fieldLabel(name: string) {
    return fields.find((f) => f.name === name)?.label ?? name;
  }

  function renderCell(item: AdminItem, name: string) {
    const field = fields.find((f) => f.name === name);
    const value = item[name];
    if (!field) return String(value ?? "");
    if (field.type === "select") {
      const opt = field.options?.find((o) => String(o.value) === String(value));
      return opt?.label ?? (value ? String(value) : "—");
    }
    if (field.type === "number") return value === null || value === undefined || value === "" ? "—" : String(value);
    if (field.type === "switch") return value ? labels.yes ?? "Oui" : labels.no ?? "Non";
    if (field.type === "multiselect" && Array.isArray(value)) return `${value.length}`;
    return String(value ?? "");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/8 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-sand-100 sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-sand-200/60">{subtitle}</p>}
          <p className="mt-2 text-xs text-sand-200/40">
            {items.length} {labels.records ?? "élément(s)"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sand-200/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.search ?? "Rechercher…"}
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 ps-9 pe-3 text-sm text-sand-100 placeholder:text-sand-200/35 focus:border-gold-500 focus:outline-none sm:w-56"
            />
          </div>
          {toggleField && (
            <div className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs font-semibold">
              {(["all", "on", "off"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 transition-colors",
                    statusFilter === s ? "bg-gold-500 text-night-900" : "text-sand-200/60 hover:text-sand-100",
                  )}
                >
                  {s === "all" ? labels.all ?? "Tous" : s === "on" ? labels.active ?? "Actifs" : labels.inactive ?? "Inactifs"}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={create}
            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-night-900 transition-colors hover:bg-gold-400"
          >
            <Icon name="plus" className="h-4 w-4" /> {labels.add ?? "Ajouter"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/12 p-12 text-center text-sm text-sand-200/50">
          {emptyText ?? (labels.empty ?? "Aucun élément.")}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => {
            const index = items.findIndex((i) => i.id === item.id);
            const thumb = imageField ? item[imageField] : null;
            return (
              <div
                key={item.id}
                className="group flex flex-wrap items-center gap-4 rounded-2xl border border-white/8 bg-white/[0.03] p-3 transition-colors hover:border-gold-500/40 hover:bg-white/[0.06]"
              >
                {sortable && (
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      aria-label="up"
                      disabled={index <= 0}
                      onClick={() => move(item, "up")}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 text-sand-200/60 disabled:opacity-25 hover:border-gold-500 hover:text-gold-400"
                    >
                      <Icon name="chevronDown" className="h-3 w-3 rotate-180" />
                    </button>
                    <button
                      type="button"
                      aria-label="down"
                      disabled={index >= items.length - 1}
                      onClick={() => move(item, "down")}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 text-sand-200/60 disabled:opacity-25 hover:border-gold-500 hover:text-gold-400"
                    >
                      <Icon name="chevronDown" className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {thumb && (
                  <img src={thumb} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" loading="lazy" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-sand-100">{String(item[titleField] ?? "—")}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-sand-200/55">
                    {columns.map((col) => (
                      <span key={col} className="inline-flex items-center gap-1">
                        <span className="text-sand-200/35">{fieldLabel(col)}:</span>
                        <span className="max-w-[16rem] truncate">{renderCell(item, col)}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {toggleField && (
                    <button
                      type="button"
                      onClick={() => toggle(item, toggleField)}
                      aria-pressed={Boolean(item[toggleField])}
                      className={cn(
                        "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                        item[toggleField] ? "bg-[#25D366]" : "bg-white/15",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-1 h-5 w-5 rounded-full bg-white transition-all",
                          item[toggleField] ? "start-6" : "start-1",
                        )}
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => edit(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-sand-200/70 transition-colors hover:border-gold-500 hover:text-gold-400"
                    aria-label={labels.edit ?? "Modifier"}
                  >
                    <Icon name="edit" className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-sand-200/70 transition-colors hover:border-red-500 hover:text-red-400"
                    aria-label={labels.delete ?? "Supprimer"}
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* -------- editor drawer -------- */}
      {open && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-night-900/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            className="h-full w-full max-w-2xl overflow-y-auto border-s border-white/10 bg-night-800 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold text-sand-100">
                {form.id ? labels.edit ?? "Modifier" : labels.add ?? "Ajouter"}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-sand-200/70 hover:border-gold-500"
                aria-label="close"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {fields.map((field) => (
                <div
                  key={field.name}
                  className={cn(
                    field.type === "textarea" || field.type === "images" || field.type === "multiselect" || field.full
                      ? "sm:col-span-2"
                      : "",
                  )}
                >
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">
                    {field.label}
                  </label>

                  {field.type === "text" && (
                    <input
                      className="admin-input"
                      value={String(form[field.name] ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    />
                  )}

                  {field.type === "date" && (
                    <input
                      type="date"
                      className="admin-input"
                      value={String(form[field.name] ?? "").slice(0, 10)}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    />
                  )}

                  {field.type === "number" && (
                    <input
                      type="number"
                      className="admin-input"
                      value={form[field.name] === null ? "" : String(form[field.name] ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    />
                  )}

                  {field.type === "textarea" && (
                    <textarea
                      rows={field.rows ?? 4}
                      className="admin-input"
                      value={String(form[field.name] ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    />
                  )}

                  {field.type === "select" && (
                    <select
                      className="admin-input"
                      value={String(form[field.name] ?? "")}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    >
                      {field.options?.map((opt) => (
                        <option key={String(opt.value)} value={String(opt.value)}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.type === "switch" && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, [field.name]: !form[field.name] })}
                      className={cn(
                        "relative h-8 w-14 rounded-full transition-colors",
                        form[field.name] ? "bg-[#25D366]" : "bg-white/15",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-1.5 h-5 w-5 rounded-full bg-white transition-all",
                          form[field.name] ? "start-7" : "start-1.5",
                        )}
                      />
                    </button>
                  )}

                  {field.type === "image" && (
                    <div className="space-y-2">
                      {form[field.name] ? (
                        <div className="relative">
                          <img
                            src={String(form[field.name])}
                            alt=""
                            className="h-36 w-full rounded-xl object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, [field.name]: "" })}
                            className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-night-900/80 text-red-300"
                            aria-label="remove"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      ) : null}
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 px-4 py-3 text-xs font-semibold text-sand-200/70 hover:border-gold-500 hover:text-gold-400">
                        <Icon name="upload" className="h-4 w-4" />
                        {uploading ? "…" : labels.upload ?? "Téléverser une image"}
                        <input
                          type="file"
                          accept="image/*"
                          multiple={false}
                          className="hidden"
                          onChange={async (e) => {
                            if (!e.target.files?.length) return;
                            setUploading(true);
                            try {
                              const urls = await uploadFiles(e.target.files);
                              if (urls[0]) setForm((f: AdminItem) => ({ ...f, [field.name]: urls[0] }));
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "Upload failed");
                            } finally {
                              setUploading(false);
                            }
                          }}
                        />
                      </label>
                      <input
                        className="admin-input"
                        placeholder="https://… ou /uploads/…"
                        value={String(form[field.name] ?? "")}
                        onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                      />
                    </div>
                  )}

                  {field.type === "images" && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {(Array.isArray(form[field.name]) ? (form[field.name] as string[]) : []).map((url, i) => (
                          <div key={`${url}-${i}`} className="relative">
                            <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                const list = [...(form[field.name] as string[])];
                                list.splice(i, 1);
                                setForm({ ...form, [field.name]: list });
                              }}
                              className="absolute -end-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white"
                              aria-label="remove"
                            >
                              <Icon name="close" className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 px-4 py-3 text-xs font-semibold text-sand-200/70 hover:border-gold-500 hover:text-gold-400">
                        <Icon name="upload" className="h-4 w-4" />
                        {uploading ? "…" : labels.uploadMany ?? "Téléverser plusieurs images"}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={async (e) => {
                            if (!e.target.files?.length) return;
                            setUploading(true);
                            try {
                              const urls = await uploadFiles(e.target.files);
                              setForm((f: AdminItem) => ({
                                ...f,
                                [field.name]: [...(Array.isArray(f[field.name]) ? f[field.name] : []), ...urls],
                              }));
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "Upload failed");
                            } finally {
                              setUploading(false);
                            }
                          }}
                        />
                      </label>
                    </div>
                  )}

                  {field.type === "multiselect" && (
                    <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      {field.options?.length === 0 && (
                        <p className="text-xs text-sand-200/40">{labels.noOptions ?? "Aucune option"}</p>
                      )}
                      {field.options?.map((opt) => {
                        const selected: number[] = Array.isArray(form[field.name]) ? form[field.name] : [];
                        const isSelected = selected.includes(Number(opt.value));
                        return (
                          <button
                            key={String(opt.value)}
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                [field.name]: isSelected
                                  ? selected.filter((v) => v !== Number(opt.value))
                                  : [...selected, Number(opt.value)],
                              })
                            }
                            className={cn(
                              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-xs transition-colors",
                              isSelected ? "bg-gold-500/20 text-gold-300" : "text-sand-200/70 hover:bg-white/5",
                            )}
                          >
                            <span
                              className={cn(
                                "flex h-4 w-4 items-center justify-center rounded border",
                                isSelected ? "border-gold-500 bg-gold-500 text-night-900" : "border-white/25",
                              )}
                            >
                              {isSelected && <Icon name="check" className="h-3 w-3" />}
                            </span>
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {field.hint && <p className="mt-1 text-[11px] text-sand-200/40">{field.hint}</p>}
                </div>
              ))}
            </div>

            <div className="sticky bottom-0 mt-8 flex gap-3 border-t border-white/10 bg-night-800 pt-5">
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="flex-1 rounded-xl bg-gold-500 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-night-900 transition-colors hover:bg-gold-400 disabled:opacity-60"
              >
                {saving ? "…" : labels.save ?? "Enregistrer"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-white/15 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-sand-200/80 hover:border-gold-500"
              >
                {labels.cancel ?? "Annuler"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------- delete confirm -------- */}
      {toDelete && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-night-900/80 p-6 backdrop-blur-sm"
          onClick={() => setToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-white/10 bg-night-800 p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
              <Icon name="trash" className="h-5 w-5" />
            </span>
            <h4 className="font-display mt-4 text-xl font-semibold text-sand-100">
              {labels.confirmTitle ?? "Confirmer la suppression"}
            </h4>
            <p className="mt-2 text-sm text-sand-200/70">
              {labels.confirmText ?? "Cette action est définitive."}{" "}
              <span className="font-bold text-sand-100">{String(toDelete[titleField] ?? "")}</span>
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => remove(toDelete)}
                className="flex-1 rounded-xl bg-red-500 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-red-600"
              >
                {labels.delete ?? "Supprimer"}
              </button>
              <button
                type="button"
                onClick={() => setToDelete(null)}
                className="flex-1 rounded-xl border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-widest text-sand-200/80 hover:border-gold-500"
              >
                {labels.cancel ?? "Annuler"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
