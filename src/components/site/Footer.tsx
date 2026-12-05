import Link from "next/link";
import { Icon, Logo, WhatsAppGlyph } from "@/components/ui/Icons";
import type { Settings } from "@/db/schema";
import type { TFunc } from "@/lib/i18n";

const SOCIALS = [
  { key: "facebook", icon: "facebook" },
  { key: "instagram", icon: "instagram" },
  { key: "tiktok", icon: "tiktok" },
  { key: "youtube", icon: "youtube" },
] as const;

export default function Footer({
  settings,
  nav,
  t,
  waHref,
}: {
  settings: Settings;
  nav: { href: string; label: string }[];
  t: TFunc;
  waHref: string;
}) {
  const socials = SOCIALS.map((s) => ({
    ...s,
    url: (settings as unknown as Record<string, string | null>)[s.key],
  })).filter((s) => Boolean(s.url));

  return (
    <footer className="relative overflow-hidden bg-night-900 text-sand-200">
      <div className="pointer-events-none absolute inset-0 bg-grain opacity-[0.16]" />
      <div className="pointer-events-none absolute -top-24 start-1/4 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/40 text-gold-400">
                <Logo className="h-7 w-7" />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold text-sand-100">{settings.siteName}</p>
                <p className="tracking-luxe text-[10px] uppercase text-gold-400/80">{settings.tagline}</p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sand-200/70">
              {t("footer.tagline")}
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition-transform hover:scale-[1.03]"
            >
              <WhatsAppGlyph className="h-4 w-4" /> {t("cta.whatsapp")}
            </a>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-2">
                {socials.map((s) => (
                  <a
                    key={s.key}
                    href={s.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.key}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-sand-200/80 transition-colors hover:border-gold-500 hover:text-gold-400"
                  >
                    <Icon name={s.icon} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="tracking-luxe text-[10px] font-bold uppercase text-gold-400">
              {t("footer.quicklinks")}
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sand-200/75 transition-colors hover:text-gold-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="tracking-luxe text-[10px] font-bold uppercase text-gold-400">
              {t("contact.info")}
            </p>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3">
                <Icon name="mapPin" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span className="text-sand-200/75">{settings.location}</span>
              </li>
              <li className="flex gap-3">
                <WhatsAppGlyph className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="text-sand-200/75 transition-colors hover:text-gold-400"
                >
                  {settings.whatsappDisplay}
                </a>
              </li>
              <li className="flex gap-3">
                <Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <a
                  href={`mailto:${settings.email}`}
                  className="break-all text-sand-200/75 transition-colors hover:text-gold-400"
                >
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
            <p className="tracking-luxe text-[10px] font-bold uppercase text-gold-400">
              {t("footer.book")}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-sand-200/75">{t("footer.legal")}</p>
            <Link
              href="/booking"
              className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-gold-500 px-5 py-3 text-xs font-bold uppercase tracking-widest text-night-900 transition-colors hover:bg-gold-400"
            >
              {t("cta.book")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/contact"
              className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-widest text-sand-200 transition-colors hover:border-gold-500 hover:text-gold-400"
            >
              {t("nav.contact")}
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-sand-200/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. {t("footer.rights")}</p>
          <p className="flex items-center gap-1">
  Made by <a href="https://www.instagram.com/ex_adnanel" target="_blank" className="text-gold-500 font-semibold hover:underline">Adnane Taib</a>
</p>
          <p className="flex items-center gap-2">
            <Icon name="mapPin" className="h-3.5 w-3.5 text-gold-500" /> {settings.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
