import type { Metadata } from "next";
import ContactForm from "@/components/site/ContactForm";
import { SectionHeading } from "@/components/site/Cards";
import PageHero from "@/components/site/PageHero";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getDict, getLocale, makeT } from "@/lib/i18n";
import { getSettings } from "@/lib/queries";
import { waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.contact"),
    description:
      "Contactez Agafay Hamdan Desert : WhatsApp, e-mail, formulaire et localisation dans le désert d'Agafay près de Marrakech.",
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const [locale, settings] = await Promise.all([getLocale(), getSettings()]);
  const t = makeT(locale);
  const dict = getDict(locale);
  const wa = waLink(
    settings.whatsapp,
    locale === "ar"
      ? `مرحباً ${settings.siteName}، لدي سؤال.`
      : locale === "en"
        ? `Hello ${settings.siteName}, I have a question.`
        : `Bonjour ${settings.siteName}, j'ai une question concernant vos activités dans le désert d'Agafay.`,
  );

  const socials = [
    { key: "facebook", icon: "facebook", url: settings.facebook },
    { key: "instagram", icon: "instagram", url: settings.instagram },
    { key: "tiktok", icon: "tiktok", url: settings.tiktok },
    { key: "youtube", icon: "youtube", url: settings.youtube },
  ].filter((s) => s.url);

  return (
    <>
      <PageHero
        image="/images/desert-dinner.jpg"
        eyebrow={settings.siteName}
        title={t("contact.title")}
        text={t("contact.subtitle")}
      />

      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:px-8">
          <Reveal className="space-y-4">
            <div className="rounded-[2rem] border border-sand-200 bg-white p-7">
              <p className="tracking-luxe text-[10px] font-bold uppercase text-clay-600">{t("contact.info")}</p>
              <h2 className="font-display mt-2 text-3xl font-semibold text-clay-900">{settings.siteName}</h2>
              <ul className="mt-6 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-gold-600">
                    <Icon name="mapPin" className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block font-bold text-clay-900">{t("contact.location")}</span>
                    <span className="text-clay-700/80">{settings.location}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/12 text-[#128C4B]">
                    <WhatsAppGlyph className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block font-bold text-clay-900">WhatsApp</span>
                    <a href={wa} target="_blank" rel="noopener noreferrer" dir="ltr" className="text-clay-700/80 hover:text-[#128C4B]">
                      {settings.whatsappDisplay} · {settings.whatsapp}
                    </a>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-gold-600">
                    <Icon name="mail" className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block font-bold text-clay-900">E-mail</span>
                    <a href={`mailto:${settings.email}`} className="break-all text-clay-700/80 hover:text-gold-600">
                      {settings.email}
                    </a>
                  </span>
                </li>
              </ul>
              {socials.length > 0 && (
                <div className="mt-6 flex gap-2 border-t border-sand-200 pt-5">
                  {socials.map((s) => (
                    <a
                      key={s.key}
                      href={s.url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.key}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-sand-300 text-clay-700 transition-colors hover:border-gold-500 hover:text-gold-600"
                    >
                      <Icon name={s.icon} className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-sand-200 bg-white">
              <p className="tracking-luxe border-b border-sand-200 px-7 py-4 text-[10px] font-bold uppercase text-clay-600">
                {t("contact.map")}
              </p>
              {settings.mapEmbedUrl ? (
                <iframe
                  src={settings.mapEmbedUrl}
                  title={t("contact.map")}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-72 flex-col items-center justify-center gap-3 bg-sand-100 px-8 text-center">
                  <Icon name="mapPin" className="h-8 w-8 text-gold-600" />
                  <p className="text-sm text-clay-700">{settings.location}</p>
                  <p className="text-xs text-clay-600/70">{t("contact.mapMissing")}</p>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <ContactForm dict={dict} waHref={wa} email={settings.email} />
          </Reveal>
        </div>
      </section>

      <section className="bg-sand-100/70 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <SectionHeading eyebrow={t("nav.booking")} title={t("home.bookSection")} text={t("booking.subtitle")} />
        </div>
      </section>
    </>
  );
}
