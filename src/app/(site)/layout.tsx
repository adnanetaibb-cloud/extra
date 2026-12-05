import type { ReactNode } from "react";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import WhatsAppFab from "@/components/site/WhatsAppFab";
import { getDict, getLocale, makeT } from "@/lib/i18n";
import { getSettings } from "@/lib/queries";
import { waLink } from "@/lib/utils";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [locale, settings] = await Promise.all([getLocale(), getSettings()]);
  const t = makeT(locale);
  const dict = getDict(locale);

  const nav = [
    { href: "/", label: t("nav.home") },
    { href: "/about", label: t("nav.about") },
    { href: "/activities", label: t("nav.activities") },
    { href: "/packages", label: t("nav.packages") },
    { href: "/dining", label: t("nav.dining") },
    { href: "/gallery", label: t("nav.gallery") },
    { href: "/contact", label: t("nav.contact") },
  ];

  const waHref = waLink(
    settings.whatsapp,
    locale === "ar"
      ? `مرحباً ${settings.siteName}، أود الحصول على معلومات حول أنشطة الصحراء.`
      : locale === "en"
        ? `Hello ${settings.siteName}, I would like more information about your desert activities.`
        : `Bonjour ${settings.siteName}, je souhaite des informations sur vos activités dans le désert d'Agafay.`,
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        nav={nav}
        dict={dict}
        siteName={settings.siteName}
        logoUrl={settings.logoUrl}
        waHref={waHref}
        locale={locale}
      />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} nav={nav} t={t} waHref={waHref} />
      <WhatsAppFab href={waHref} label="WhatsApp" />
    </div>
  );
}
