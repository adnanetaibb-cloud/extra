"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, Logo, WhatsAppGlyph } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

const LANGUAGES: Array<{ code: string; label: string; short: string }> = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
  { code: "ar", label: "العربية", short: "AR" },
];

export default function Header({
  nav,
  dict,
  siteName,
  logoUrl,
  waHref,
  transparentAtTop = false,
  locale,
}: {
  nav: NavItem[];
  dict: Record<string, string>;
  siteName: string;
  logoUrl: string | null;
  waHref: string;
  transparentAtTop?: boolean;
  locale: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setLangOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const glass = scrolled || !transparentAtTop || pathname !== "/" || open;
  const active = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  function switchLocale(code: string) {
    document.cookie = `ahd_locale=${code};path=/;max-age=31536000;SameSite=Lax`;
    setLangOpen(false);
    router.refresh();
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        glass
          ? "glass-sand border-b border-sand-200/80 shadow-[0_10px_40px_-24px_rgba(38,25,15,0.5)]"
          : "border-b border-white/10 bg-gradient-to-b from-night-900/70 to-transparent",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label={siteName}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={siteName} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <span
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full border transition-colors",
                glass
                  ? "border-gold-500/40 bg-clay-800 text-gold-400"
                  : "border-white/30 bg-white/10 text-gold-300",
              )}
            >
              <Logo className="h-6 w-6" />
            </span>
          )}
          <span className="leading-tight">
            <span
              className={cn(
                "font-display block text-lg font-semibold tracking-wide sm:text-xl",
                glass ? "text-clay-900" : "text-white",
              )}
            >
              {siteName}
            </span>
            <span
              className={cn(
                "tracking-luxe block text-[9px] uppercase sm:text-[10px]",
                glass ? "text-clay-600/80" : "text-gold-300/90",
              )}
            >
              Agafay · Marrakech
            </span>
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 xl:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-full px-3 py-2 text-[13px] font-semibold transition-colors",
                glass
                  ? active(item.href)
                    ? "text-clay-900"
                    : "text-clay-700/80 hover:text-clay-900"
                  : active(item.href)
                    ? "text-white"
                    : "text-white/75 hover:text-white",
              )}
            >
              {item.label}
              {active(item.href) && (
                <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gold-500" />
              )}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2 xl:ms-0">
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-label={dict["common.language"]}
              aria-expanded={langOpen}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-colors",
                glass
                  ? "border-sand-300 text-clay-800 hover:border-gold-500"
                  : "border-white/30 text-white hover:border-gold-400",
              )}
            >
              <Icon name="globe" className="h-4 w-4" />
              {LANGUAGES.find((l) => l.code === locale)?.short ?? "FR"}
              <Icon name="chevronDown" className="h-3 w-3" />
            </button>
            {langOpen && (
              <div className="absolute end-0 mt-2 w-40 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-luxe">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => switchLocale(l.code)}
                    className={cn(
                      "flex w-full items-center justify-between px-4 py-2.5 text-start text-sm transition-colors hover:bg-sand-100",
                      l.code === locale ? "font-bold text-clay-900" : "text-clay-700",
                    )}
                  >
                    {l.label}
                    {l.code === locale && <Icon name="check" className="h-4 w-4 text-gold-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "hidden items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition-transform hover:scale-[1.03] md:flex",
              glass
                ? "bg-[#25D366] text-white"
                : "bg-[#25D366] text-white shadow-lg shadow-black/20",
            )}
          >
            <WhatsAppGlyph className="h-4 w-4" />
            WhatsApp
          </a>

          <Link
            href="/booking"
            className={cn(
              "hidden rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-widest transition-all hover:scale-[1.03] lg:block",
              glass
                ? "bg-clay-900 text-sand-100 hover:bg-clay-800"
                : "bg-gold-500 text-night-900 hover:bg-gold-400",
            )}
          >
            {dict["nav.booking"]}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? dict["common.close"] : dict["nav.home"]}
            aria-expanded={open}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border transition-colors xl:hidden",
              glass ? "border-sand-300 text-clay-900" : "border-white/30 text-white",
            )}
          >
            <Icon name={open ? "close" : "menu"} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* mobile drawer */}
      <div
        className={cn(
          "overflow-hidden border-t border-sand-200 bg-sand-50 transition-[max-height] duration-500 xl:hidden",
          open ? "max-h-[80vh] overflow-y-auto" : "max-h-0",
        )}
      >
        <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                active(item.href) ? "bg-clay-900 text-sand-100" : "text-clay-800 hover:bg-sand-100",
              )}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => switchLocale(l.code)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors",
                  l.code === locale
                    ? "border-gold-500 bg-gold-500/10 text-clay-900"
                    : "border-sand-300 text-clay-700",
                )}
              >
                {l.short} · {l.label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white"
            >
              <WhatsAppGlyph className="h-4 w-4" /> WhatsApp
            </a>
            <Link
              href="/booking"
              className="flex items-center justify-center gap-2 rounded-xl bg-clay-900 px-4 py-3 text-sm font-bold text-sand-100"
            >
              {dict["nav.booking"]}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
