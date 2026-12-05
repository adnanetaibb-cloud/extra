import type { Locale } from "./i18n";

export function cn(...parts: Array<unknown>): string {
  return parts.filter((p): p is string => typeof p === "string" && p.length > 0).join(" ");
}

/** Normalises any phone format into the digits required by wa.me */
export function whatsappNumber(raw: string): string {
  return (raw || "").replace(/[^\d]/g, "").replace(/^0+/, "");
}

export function waLink(phone: string, message: string): string {
  return `https://wa.me/${whatsappNumber(phone)}?text=${encodeURIComponent(message)}`;
}

export function bookingMessage(
  itemName: string,
  settings: { siteName: string; kind?: string },
  locale: Locale,
): string {
  const templates: Record<Locale, string> = {
    fr: `Bonjour ${settings.siteName}, je souhaite réserver ${settings.kind === "activity" ? "l'activité" : "le forfait"} « ${itemName} ». Merci de me communiquer les disponibilités.`,
    en: `Hello ${settings.siteName}, I would like to book the ${settings.kind === "activity" ? "activity" : "package"} "${itemName}". Please let me know the availability.`,
    ar: `مرحباً ${settings.siteName}، أود حجز ${settings.kind === "activity" ? "النشاط" : "الباقة"} "${itemName}". المرجو إخباري بالتوفر.`,
  };
  return templates[locale] ?? templates.fr;
}

export function formatPrice(price: number | null | undefined, locale: Locale): string {
  if (price === null || price === undefined) {
    return locale === "fr"
      ? "Prix sur demande"
      : locale === "ar"
        ? "السعر عند الطلب"
        : "Price on request";
  }
  const formatted = new Intl.NumberFormat(
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-US" : "fr-FR",
  ).format(price);
  return `${formatted} ${locale === "ar" ? "درهم" : "MAD"}`;
}

export function formatDuration(minutes: number | null | undefined, locale: Locale): string {
  if (!minutes) return "—";
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return locale === "fr" ? `${h} h` : locale === "ar" ? `${h} ساعة` : `${h} h`;
  }
  if (minutes > 60) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h${m.toString().padStart(2, "0")}`;
  }
  return locale === "fr" ? `${minutes} min` : locale === "ar" ? `${minutes} دقيقة` : `${minutes} min`;
}

export function discountPercent(price: number | null, promo: number | null): number | null {
  if (!price || !promo || promo >= price) return null;
  return Math.round(((price - promo) / price) * 100);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u0600-\u06FF]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80) || `item-${Date.now().toString(36)}`;
}

export function bookingReference(): string {
  const now = new Date();
  const stamp = `${now.getFullYear().toString().slice(2)}${(now.getMonth() + 1)
    .toString()
    .padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}`;
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `AHD-${stamp}-${random}`;
}

export function formatDate(value: string | Date | null | undefined, locale: Locale): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-FR",
    { dateStyle: "medium" },
  ).format(date);
}

export function formatDateTime(value: string | Date | null | undefined, locale: Locale): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
