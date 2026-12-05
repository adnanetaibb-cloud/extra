import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/site/Cards";
import PageHero from "@/components/site/PageHero";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getLocale, loc, makeT } from "@/lib/i18n";
import { getFoodMenu, getSettings } from "@/lib/queries";
import { formatPrice, waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.dining"),
    description:
      locale === "fr"
        ? "Petit-déjeuner marocain, déjeuner traditionnel, dîner aux lanternes et thé à la menthe dans le désert d'Agafay."
        : locale === "en"
          ? "Moroccan breakfast, traditional lunch, lantern dinner and mint tea in the Agafay desert."
          : "فطور مغربي، غداء تقليدي، عشاء بالفوانيس وشاي بالنعناع في صحراء أكافاي.",
    alternates: { canonical: "/dining" },
  };
}

export default async function DiningPage() {
  const [locale, settings, menu] = await Promise.all([getLocale(), getSettings(), getFoodMenu()]);
  const t = makeT(locale);
  const wa = waLink(
    settings.whatsapp,
    locale === "ar"
      ? `مرحباً ${settings.siteName}، أود حجز طاولة في المخيم.`
      : locale === "en"
        ? `Hello ${settings.siteName}, I would like to book a table at the camp.`
        : `Bonjour ${settings.siteName}, je souhaite réserver une table au camp (déjeuner ou dîner marocain).`,
  );

  return (
    <>
      <PageHero
        image="/images/moroccan-tea.jpg"
        eyebrow={locale === "fr" ? "Cuisine & hospitalité" : locale === "en" ? "Cuisine & hospitality" : "مطبخ وضيافة"}
        title={t("nav.dining")}
        text={t("dining.subtitle")}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar mb-12 flex gap-2 overflow-x-auto pb-2">
            {menu.categories.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.slug}`}
                className="shrink-0 rounded-full border border-sand-300 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-clay-700 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                {loc(cat, "name", locale)}
              </a>
            ))}
          </div>

          {menu.categories.length === 0 && (
            <p className="rounded-[2rem] border border-dashed border-sand-300 p-12 text-center text-sm text-clay-600">
              {locale === "fr" ? "Le menu sera publié prochainement." : locale === "en" ? "The menu will be published soon." : "سينشر القائمة قريباً."}
            </p>
          )}

          <div className="space-y-20">
            {menu.categories.map((cat, catIndex) => (
              <div key={cat.id} id={cat.slug} className="scroll-mt-24">
                <Reveal>
                  <SectionHeading
                    align="start"
                    eyebrow={`${String(catIndex + 1).padStart(2, "0")}`}
                    title={loc(cat, "name", locale)}
                    text={loc(cat, "description", locale) || undefined}
                  />
                </Reveal>
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                  {cat.items.map((item, i) => (
                    <Reveal key={item.id} delay={i * 60}>
                      <article className="group flex h-full gap-4 rounded-[1.5rem] border border-sand-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-luxe">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={loc(item, "name", locale)}
                            loading="lazy"
                            className="h-24 w-24 shrink-0 rounded-2xl object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-display text-lg font-semibold text-clay-900">
                              {loc(item, "name", locale)}
                            </h3>
                            <span className="shrink-0 text-sm font-bold text-gold-600">
                              {formatPrice(item.price, locale)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-clay-700/80">
                            {loc(item, "description", locale)}
                          </p>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-night-900 py-20">
        <img
          src="/images/desert-dinner.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Reveal>
            <SectionHeading dark title={t("dining.order")} text={t("booking.subtitle")} />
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
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white"
              >
                <WhatsAppGlyph className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
