import type { Metadata } from "next";
import Link from "next/link";
import { ActivityCard, SectionHeading } from "@/components/site/Cards";
import PageHero from "@/components/site/PageHero";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getLocale, makeT } from "@/lib/i18n";
import { getActivities, getSettings } from "@/lib/queries";
import { waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.activities"),
    description:
      locale === "fr"
        ? "Balade à dos de chameau, quad, buggy, thé marocain, gastronomie et coucher de soleil dans le désert d'Agafay près de Marrakech."
        : locale === "en"
          ? "Camel ride, quad, buggy, Moroccan tea, gastronomy and sunset experiences in the Agafay desert near Marrakech."
          : "جولة على ظهر الجمل، دراجات رباعية، باغي، شاي مغربي، فن الطبخ وغروب الشمس في صحراء أكافاي قرب مراكش.",
    alternates: { canonical: "/activities" },
  };
}

export default async function ActivitiesPage() {
  const [locale, settings, list] = await Promise.all([getLocale(), getSettings(), getActivities()]);
  const t = makeT(locale);
  const wa = waLink(
    settings.whatsapp,
    locale === "ar"
      ? `مرحباً ${settings.siteName}، أريد معلومات عن أنشطة الصحراء.`
      : locale === "en"
        ? `Hello ${settings.siteName}, I would like information about your desert activities.`
        : `Bonjour ${settings.siteName}, je souhaite des informations sur vos activités dans le désert d'Agafay.`,
  );

  return (
    <>
      <PageHero
        image="/images/quad-adventure.jpg"
        eyebrow="Agafay · Marrakech"
        title={t("activities.title")}
        text={t("activities.subtitle")}
      />

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {list.length === 0 ? (
            <p className="rounded-[2rem] border border-dashed border-sand-300 p-12 text-center text-sm text-clay-600">
              {locale === "fr"
                ? "Les activités seront publiées prochainement par notre équipe."
                : locale === "en"
                  ? "Activities will be published soon by our team."
                  : "ستنشر فريقنا الأنشطة قريباً."}
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((activity, i) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  locale={locale}
                  t={t}
                  whatsapp={settings.whatsapp}
                  delay={i * 80}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden bg-night-900 py-20">
        <img
          src="/images/hero-agafay.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center">
          <Reveal>
            <SectionHeading
              dark
              title={t("home.bookSection")}
              text={t("booking.subtitle")}
            />
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-night-900 transition-colors hover:bg-gold-400"
              >
                {t("cta.book")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-transform hover:scale-[1.02]"
              >
                <WhatsAppGlyph className="h-4 w-4" /> {t("cta.whatsapp")}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
