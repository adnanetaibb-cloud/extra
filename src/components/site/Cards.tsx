import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Activity, Review } from "@/db/schema";
import type { PackageWithActivities } from "@/lib/queries";
import type { Locale, TFunc } from "@/lib/i18n";
import { loc } from "@/lib/i18n";
import { cn, discountPercent, formatDuration, formatPrice, waLink } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  text,
  dark = false,
  align = "center",
  action,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  dark?: boolean;
  align?: "center" | "start";
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" ? "items-center text-center" : "items-start text-start",
        action && "md:flex-row md:items-end md:justify-between md:text-start",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p
            className={cn(
              "tracking-luxe text-[10px] font-bold uppercase sm:text-[11px]",
              dark ? "text-gold-400" : "text-clay-600",
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "font-display mt-3 text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-[2.9rem]",
            dark ? "text-sand-100" : "text-clay-900",
          )}
        >
          {title}
        </h2>
        {text && (
          <p className={cn("mt-4 text-sm leading-relaxed sm:text-base", dark ? "text-sand-200/70" : "text-clay-700/80")}>
            {text}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Badge({ kind, t }: { kind: string | null; t: TFunc }) {
  if (!kind) return null;
  const isBest = kind === "bestseller";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest shadow-lg",
        isBest ? "bg-gold-500 text-night-900" : "bg-clay-900 text-gold-300",
      )}
    >
      <Icon name={isBest ? "star" : "sparkle"} className="h-3 w-3" />
      {isBest ? t("label.badge.bestseller") : t("label.badge.special")}
    </span>
  );
}

export function PriceTag({
  price,
  promo,
  locale,
  compact = false,
}: {
  price: number | null;
  promo?: number | null;
  locale: Locale;
  compact?: boolean;
}) {
  const off = discountPercent(price, promo ?? null);
  return (
    <div className="flex items-baseline gap-2">
      {promo ? (
        <>
          <span className={cn("font-display font-bold text-clay-900", compact ? "text-lg" : "text-2xl")}>
            {formatPrice(promo, locale)}
          </span>
          <span className="text-sm text-clay-600/60 line-through">{formatPrice(price, locale)}</span>
        </>
      ) : (
        <span className={cn("font-display font-bold text-clay-900", compact ? "text-lg" : "text-2xl")}>
          {formatPrice(price, locale)}
        </span>
      )}
      {off && (
        <span className="rounded-full bg-clay-900 px-2 py-0.5 text-[10px] font-bold text-gold-300">
          -{off}%
        </span>
      )}
    </div>
  );
}

export function ActivityCard({
  activity,
  locale,
  t,
  whatsapp,
  delay = 0,
}: {
  activity: Activity;
  locale: Locale;
  t: TFunc;
  whatsapp: string;
  delay?: number;
}) {
  const title = loc(activity, "title", locale);
  const description = loc(activity, "description", locale);
  const wa = waLink(
    whatsapp,
    locale === "ar"
      ? `مرحباً، أود حجز النشاط "${title}". المرجو إخباري بالتوفر.`
      : locale === "en"
        ? `Hello, I would like to book the activity "${title}". Please let me know the availability.`
        : `Bonjour Agafay Hamdan Desert, je souhaite réserver l'activité « ${title} ». Merci de me communiquer les disponibilités.`,
  );
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-sand-200 bg-white shadow-[0_18px_50px_-30px_rgba(38,25,15,0.55)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-luxe">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={activity.image ?? "/images/hero-agafay.jpg"}
            alt={title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900/80 via-night-900/10 to-transparent" />
          <span className="absolute top-4 start-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-night-900/60 text-gold-400 backdrop-blur">
            <Icon name={activity.icon} className="h-5 w-5" />
          </span>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <h3 className="font-display text-2xl leading-tight font-semibold text-white">{title}</h3>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4 p-6">
          <p className="text-sm leading-relaxed text-clay-700/85">{description}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-clay-700">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-3 py-1.5">
              <Icon name="clock" className="h-3.5 w-3.5 text-gold-600" />
              {formatDuration(activity.duration, locale)}
            </span>
            <PriceTag price={activity.price} locale={locale} compact />
          </div>
          {Array.isArray(activity.highlights) && (activity.highlights as Array<Record<string, string>>).length > 0 && (
            <ul className="grid gap-1.5">
              {(activity.highlights as Array<Record<string, string>>).slice(0, 3).map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-clay-700/80">
                  <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                  <span>{h[locale] || h.fr}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex items-center gap-2 pt-2">
            <Link
              href={`/booking?type=activity&item=${encodeURIComponent(title)}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-clay-900 px-4 py-3 text-xs font-bold uppercase tracking-widest text-sand-100 transition-colors hover:bg-clay-800"
            >
              {t("cta.bookNow")}
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#25D366]/12 text-[#128C4B] transition-colors hover:bg-[#25D366] hover:text-white"
            >
              <WhatsAppGlyph className="h-5 w-5" />
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function PackageCard({
  pkg,
  locale,
  t,
  whatsapp,
  siteName,
  delay = 0,
}: {
  pkg: PackageWithActivities;
  locale: Locale;
  t: TFunc;
  whatsapp: string;
  siteName: string;
  delay?: number;
}) {
  const title = loc(pkg, "title", locale);
  const description = loc(pkg, "description", locale);
  const includes = (pkg.includes as Array<Record<string, string>>) ?? [];
  const linked = pkg.includedActivities.map((a) => loc(a, "title", locale));
  const list = linked.length > 0 ? linked : includes.map((i) => i[locale] || i.fr);

  const wa = waLink(
    whatsapp,
    locale === "ar"
      ? `مرحباً ${siteName}، أود حجز الباقة "${title}". المرجو إخباري بالتوفر.`
      : locale === "en"
        ? `Hello ${siteName}, I would like to book the package "${title}". Please let me know the availability.`
        : `Bonjour ${siteName}, je souhaite réserver le forfait « ${title} ». Merci de me communiquer les disponibilités.`,
  );

  return (
    <Reveal delay={delay} className="h-full">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-night-800 text-sand-100 shadow-luxe transition-all duration-500 hover:-translate-y-1.5">
        <div className="relative aspect-[16/11] overflow-hidden">
          <img
            src={pkg.image ?? "/images/hero-agafay.jpg"}
            alt={title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover opacity-90 transition-transform duration-[1.4s] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-night-900/40 to-transparent" />
          <div className="absolute top-4 start-4">
            <Badge kind={pkg.badge} t={t} />
          </div>
          <div className="absolute inset-x-5 bottom-4">
            <h3 className="font-display text-2xl leading-tight font-semibold text-white sm:text-[1.7rem]">
              {title}
            </h3>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4 p-6">
          <p className="text-sm leading-relaxed text-sand-200/75">{description}</p>
          {list.length > 0 && (
            <ul className="grid gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <li className="tracking-luxe text-[9px] font-bold uppercase text-gold-400">
                {t("label.included")}
              </li>
              {list.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-sand-200/85">
                  <Icon name="check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-sand-200/80">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5">
              <Icon name="clock" className="h-3.5 w-3.5 text-gold-400" />
              {formatDuration(pkg.duration, locale)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5">
              <Icon name="box" className="h-3.5 w-3.5 text-gold-400" />
              {list.length || pkg.includedActivities.length}
            </span>
          </div>
          <div className="mt-auto space-y-4 pt-2">
            <div className="flex items-baseline gap-2">
              {pkg.promoPrice ? (
                <>
                  <span className="font-display text-3xl font-bold text-gold-400">
                    {formatPrice(pkg.promoPrice, locale)}
                  </span>
                  <span className="text-sm text-sand-200/50 line-through">
                    {formatPrice(pkg.price, locale)}
                  </span>
                  {discountPercent(pkg.price, pkg.promoPrice) && (
                    <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-night-900">
                      -{discountPercent(pkg.price, pkg.promoPrice)}%
                    </span>
                  )}
                </>
              ) : (
                <span className="font-display text-2xl font-bold text-gold-400">
                  {formatPrice(pkg.price, locale)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition-transform hover:scale-[1.02]"
              >
                <WhatsAppGlyph className="h-4 w-4" /> {t("cta.whatsapp")}
              </a>
              <Link
                href={`/booking?type=package&item=${encodeURIComponent(title)}`}
                className="flex items-center justify-center rounded-2xl border border-white/20 px-4 py-3 text-xs font-bold uppercase tracking-widest text-sand-100 transition-colors hover:border-gold-500 hover:text-gold-400"
                aria-label={t("cta.bookNow")}
              >
                <Icon name="calendar" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function ReviewCard({ review, delay = 0 }: { review: Review; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <figure className="flex h-full flex-col gap-4 rounded-[1.75rem] border border-sand-200 bg-white p-6 shadow-[0_18px_50px_-32px_rgba(38,25,15,0.5)]">
        <div className="flex items-center gap-1 text-gold-500">
          {Array.from({ length: 5 }).map((_, i) => (
            <Icon
              key={i}
              name="star"
              className={cn("h-4 w-4", i < review.rating ? "fill-gold-500" : "opacity-25")}
            />
          ))}
        </div>
        <blockquote className="font-display flex-1 text-lg leading-relaxed text-clay-800">
          « {review.comment} »
        </blockquote>
        <figcaption className="flex items-center gap-3 border-t border-sand-200 pt-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-900 font-display text-sm font-bold text-gold-300">
            {review.name.slice(0, 1).toUpperCase()}
          </span>
          <span className="text-sm">
            <span className="block font-bold text-clay-900">{review.name}</span>
            {review.country && <span className="block text-xs text-clay-600/70">{review.country}</span>}
          </span>
        </figcaption>
      </figure>
    </Reveal>
  );
}
