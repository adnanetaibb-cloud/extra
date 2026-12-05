import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/site/Cards";
import PageHero from "@/components/site/PageHero";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getLocale, loc, makeT } from "@/lib/i18n";
import { getActivities, getHomeSections, getPackages, getSettings } from "@/lib/queries";
import { waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.about"),
    description:
      "Agafay Hamdan Desert : une équipe passionnée au cœur du désert d'Agafay, à 40 minutes de Marrakech. Activités, forfaits et hospitalité marocaine authentique.",
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const [locale, settings, sections, allActivities, allPackages] = await Promise.all([
    getLocale(),
    getSettings(),
    getHomeSections(),
    getActivities(),
    getPackages(),
  ]);
  const t = makeT(locale);
  const about = sections.find((s) => s.sectionKey === "about");
  const wa = waLink(
    settings.whatsapp,
    locale === "ar"
      ? `مرحباً ${settings.siteName}، أود معرفة المزيد عنكم.`
      : locale === "en"
        ? `Hello ${settings.siteName}, I would like to know more about you.`
        : `Bonjour ${settings.siteName}, je souhaite en savoir plus sur votre camp dans le désert d'Agafay.`,
  );

  const values =
    locale === "ar"
      ? [
          { i: "shield", t: "السلامة أولاً", d: "معدات مراقبة ومرشدون ذوو خبرة." },
          { i: "tea", t: "ضيافة أصيلة", d: "شاي بالنعناع وأطباق تُحضَّر في المكان." },
          { i: "sparkle", t: "احترام الصحراء", d: "نحافظ على نظافة الموقع وهدوئه." },
          { i: "users", t: "حسب الطلب", d: "برامج خاصة للعائلات والمجموعات." },
        ]
      : locale === "en"
        ? [
            { i: "shield", t: "Safety first", d: "Checked equipment and experienced guides." },
            { i: "tea", t: "Authentic hospitality", d: "Mint tea and food prepared on site." },
            { i: "sparkle", t: "Respect for the desert", d: "We keep the site clean and quiet." },
            { i: "users", t: "Tailor-made", d: "Private programmes for families and groups." },
          ]
        : [
            { i: "shield", t: "La sécurité d'abord", d: "Équipement contrôlé et guides expérimentés." },
            { i: "tea", t: "Hospitalité authentique", d: "Thé à la menthe et cuisine préparés sur place." },
            { i: "sparkle", t: "Respect du désert", d: "Nous préservons la propreté et le calme du site." },
            { i: "users", t: "Sur mesure", d: "Programmes privés pour familles et groupes." },
          ];

  return (
    <>
      <PageHero
        image={about?.image ?? settings.heroImage}
        eyebrow={settings.tagline}
        title={t("about.title")}
        text={about ? loc(about, "text", locale) : settings.aboutTextFr}
      />

      <section className="py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-2 gap-4">
              <img
                src="/images/camel-trek.jpg"
                alt={t("nav.activities")}
                loading="lazy"
                className="h-64 w-full rounded-[2rem] object-cover shadow-luxe"
              />
              <img
                src="/images/moroccan-tea.jpg"
                alt={t("nav.dining")}
                loading="lazy"
                className="mt-10 h-64 w-full rounded-[2rem] object-cover shadow-luxe"
              />
              <img
                src="/images/buggy-desert.jpg"
                alt={t("nav.packages")}
                loading="lazy"
                className="-mt-6 h-64 w-full rounded-[2rem] object-cover shadow-luxe"
              />
              <img
                src="/images/hero-agafay.jpg"
                alt={settings.siteName}
                loading="lazy"
                className="h-64 w-full rounded-[2rem] object-cover shadow-luxe"
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SectionHeading
              align="start"
              eyebrow={t("home.presentation")}
              title={settings.aboutTitleFr ? loc(settings, "aboutTitle", locale) : settings.siteName}
              text={about ? loc(about, "text", locale) : loc(settings, "aboutText", locale)}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {values.map((value) => (
                <div key={value.t} className="rounded-2xl border border-sand-200 bg-white p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-clay-900 text-gold-400">
                    <Icon name={value.i} className="h-5 w-5" />
                  </span>
                  <p className="font-display mt-4 text-lg font-semibold text-clay-900">{value.t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-clay-700/80">{value.d}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-night-900 py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 text-center sm:px-6 lg:grid-cols-4">
          {[
            { v: allActivities.length, l: t("home.stats.activities") },
            { v: allPackages.length, l: t("nav.packages") },
            { v: "40 min", l: locale === "fr" ? "de Marrakech" : locale === "en" ? "from Marrakech" : "من مراكش" },
            { v: "FR · EN · AR", l: t("common.language") },
          ].map((s) => (
            <div key={s.l}>
              <p className="font-display text-3xl font-bold text-gold-400 sm:text-4xl">{s.v}</p>
              <p className="tracking-luxe mt-2 text-[9px] font-bold uppercase text-sand-200/70">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <SectionHeading eyebrow={t("nav.booking")} title={t("home.bookSection")} text={t("booking.subtitle")} />
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/booking"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-clay-900 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-sand-100 transition-colors hover:bg-clay-800"
            >
              {t("cta.book")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white"
            >
              <WhatsAppGlyph className="h-4 w-4" /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
