"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export type GalleryItem = {
  id: number;
  url: string;
  title: string;
  description: string;
  category: string;
};

export default function GalleryGrid({
  items,
  dict,
  allLabel,
}: {
  items: GalleryItem[];
  dict: Record<string, string>;
  allLabel: string;
}) {
  const categories = useMemo(() => {
    const set = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
    return ["all", ...set];
  }, [items]);
  const [active, setActive] = useState("all");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const filtered = useMemo(
    () => (active === "all" ? items : items.filter((i) => i.category === active)),
    [active, items],
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((v) => (v === null ? v : (v + 1) % filtered.length));
      if (e.key === "ArrowLeft")
        setLightbox((v) => (v === null ? v : (v - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, filtered.length]);

  const current = lightbox !== null ? filtered[lightbox] : null;

  return (
    <div>
      {categories.length > 2 && (
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActive(cat);
                setLightbox(null);
              }}
              className={cn(
                "shrink-0 rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors",
                active === cat
                  ? "border-clay-900 bg-clay-900 text-sand-100"
                  : "border-sand-300 text-clay-700 hover:border-gold-500",
              )}
            >
              {cat === "all" ? allLabel : cat}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {filtered.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(index)}
            className={cn(
              "group relative overflow-hidden rounded-3xl bg-clay-900",
              index % 7 === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square",
            )}
          >
            <img
              src={item.url}
              alt={item.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:opacity-80"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-night-900/85 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="absolute inset-x-4 bottom-4 translate-y-3 text-start opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <span className="block font-display text-lg font-semibold text-white">{item.title}</span>
              {item.description && (
                <span className="mt-1 block text-xs text-sand-200/75">{item.description}</span>
              )}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="rounded-3xl border border-dashed border-sand-300 p-10 text-center text-sm text-clay-600">
          {dict["common.loading"]}
        </p>
      )}

      {current && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-night-900/95 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            aria-label={dict["common.close"]}
            className="absolute top-5 end-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white"
            onClick={() => setLightbox(null)}
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={dict["common.previous"]}
            className="absolute start-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white hover:border-gold-500"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((v) => (v === null ? v : (v - 1 + filtered.length) % filtered.length));
            }}
          >
            <Icon name="chevronLeft" className="h-5 w-5 rtl:rotate-180" />
          </button>
          <figure className="max-h-[85vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={current.url}
              alt={current.title}
              className="max-h-[70vh] w-full rounded-3xl object-contain"
            />
            <figcaption className="mt-4 text-center">
              <p className="font-display text-2xl font-semibold text-sand-100">{current.title}</p>
              {current.description && (
                <p className="mt-1 text-sm text-sand-200/70">{current.description}</p>
              )}
            </figcaption>
          </figure>
          <button
            type="button"
            aria-label={dict["common.next"]}
            className="absolute end-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white hover:border-gold-500"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((v) => (v === null ? v : (v + 1) % filtered.length));
            }}
          >
            <Icon name="chevronRight" className="h-5 w-5 rtl:rotate-180" />
          </button>
        </div>
      )}
    </div>
  );
}
