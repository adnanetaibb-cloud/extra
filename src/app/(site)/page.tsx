import type { Metadata } from "next";
import Link from "next/link";
import BookingForm from "@/components/site/BookingForm";
import FaqAccordion from "@/components/site/FaqAccordion";
import GalleryGrid from "@/components/site/GalleryGrid";
import ReviewForm from "@/components/site/ReviewForm";
import { ActivityCard, PackageCard, ReviewCard, SectionHeading } from "@/components/site/Cards";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getDict, getLocale, loc, makeT } from "@/lib/i18n";
import {
  getActivities,
  getApprovedReviews,
  getFaqs,
  getFoodMenu,
  getGallery,
  getHomeSections,
  getPackages,
  getSettings,
} from "@/lib/queries";
import { cn, formatDuration, formatPrice, waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: settings.seoTitle,
    description: settings.seoDescription,
    alternates: { canonical: "/" },
  };
}

const WHY_ICONS = ["shield", "tea", "mapPin", "users", "message", "sunset"];

export default async function HomePage() {
  const [locale, settings, allActivities, allPackages, menu, gallery, faqList, reviews, sections] =
    await Promise.all([
      getLocale(),
      getSettings(),
      getActivities(),
      getPackages(),
      getFoodMenu(),
      getGallery(),
      getFaqs(),
      getApprovedReviews(),
      getHomeSections(),
    ]);

  const t = makeT(locale);
  const dict = getDict(locale);
  const section = (key: string) => sections.find((s) => s.sectionKey === key);

  const featuredActivities = allActivities.filter((a) => a.featured).length
    ? allActivities.filter((a) => a.featured)
    : allActivities.slice(0, 3);
  const homePackages = allPackages.filter((p) => p.showOnHome || p.featured).length
    ? allPackages.filter((p) => p.showOnHome || p.featured)
    : allPackages.slice(0, 3);

  const waHref = waLink(
    settings.whatsapp,
    locale === "ar"
      ? `مرحباً ${settings.siteName}، أود حجز تجربة في الصحراء.`
      : locale === "en"
        ? `Hello ${settings.siteName}, I would like to book a desert experience.`
        : `Bonjour ${settings.siteName}, je souhaite réserver une expérience dans le désert d'Agafay.`,
  );

  const bookingOptions = [
    ...allPackages.map((p) => ({ id: p.id, label: loc(p, "title", locale), type: "package" as const })),
    ...allActivities.map((a) => ({ id: a.id, label: loc(a, "title", locale), type: "activity" as const })),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: settings.siteName,
    description: settings.seoDescription,
    email: settings.email,
    telephone: settings.whatsapp,
    address: { "@type": "PostalAddress", addressLocality: "Marrakech", addressCountry: "MA" },
    image: settings.ogImage,
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqList.map((f) => ({
      "@type": "Question",
      name: loc(f, "question", locale),
      acceptedAnswer: { "@type": "Answer", text: loc(f, "answer", locale) },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      {/* ---------------- HERO ---------------- */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-night-900">
        <img
          src={settings.heroImage}
          alt={loc(settings, "heroTitle", locale)}
          className="ken-burns absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night-900/75 via-night-900/45 to-night-900/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-night-900/70 via-transparent to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <p className="tracking-luxe flex items-center gap-3 text-[10px] font-bold uppercase text-gold-400 sm:text-xs">
              <span className="h-px w-10 bg-gold-500" />
              {settings.tagline}
            </p>
            <h1 className="font-display animate-hero mt-6 text-4xl leading-[1.05] font-semibold text-balance text-white sm:text-6xl lg:text-7xl">
              {loc(settings, "heroTitle", locale)}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-sand-200/85 sm:text-lg">
              {loc(settings, "heroSubtitle", locale)}
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/activities"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-gold-500 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-night-900 transition-all hover:bg-gold-400 hover:shadow-2xl hover:shadow-gold-500/25"
              >
                {t("cta.activities")}
                <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
              <Link
                href="/booking"
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/35 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur transition-colors hover:border-gold-400 hover:text-gold-300"
              >
                {t("cta.book")}
              </Link>
            </div>
          </Reveal>

          <Reveal delay={200} className="mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/12 bg-white/10 sm:grid-cols-4">
            {[
              { value: `${allActivities.length}`, label: t("home.stats.activities") },
              { value: `${allPackages.length}`, label: t("nav.packages") },
              { value: "40 min", label: "Marrakech" },
              { value: "3", label: locale === "ar" ? "لغات" : locale === "en" ? "Languages" : "Langues" },
            ].map((stat) => (
              <div key={stat.label} className="bg-night-900/45 px-5 py-6 text-center backdrop-blur-sm">
                <p className="font-display text-3xl font-bold text-gold-400">{stat.value}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-sand-200/70">
                  {stat.label}
                </p>
              </div>
            ))}
          </Reveal>
        </div>

        <div className="absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-sand-200/60 lg:flex">
          <span className="tracking-luxe text-[9px] uppercase">{t("home.scroll")}</span>
          <span className="animate-float h-8 w-px bg-gradient-to-b from-gold-400 to-transparent" />
        </div>
      </section>

      {/* ---------------- ABOUT ---------------- */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div className="pointer-events-none absolute inset-0 bg-grain opacity-40" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal className="relative">
            <div className="overflow-hidden rounded-[2.5rem] shadow-luxe">
              <img
                src={section("about")?.image ?? settings.heroImage}
                alt={settings.siteName}
                loading="lazy"
                className="h-[26rem] w-full object-cover transition-transform duration-[1.6s] hover:scale-105 lg:h-[34rem]"
              />
            </div>
            <div className="absolute -bottom-6 -end-4 hidden rounded-3xl border border-sand-200 bg-white px-7 py-6 shadow-luxe sm:block">
              <p className="font-display text-4xl font-bold text-clay-900">
                {formatDuration(allActivities.reduce((sum, a) => sum + a.duration, 0), locale)}
              </p>
              <p className="tracking-luxe mt-1 text-[9px] font-bold uppercase text-clay-600">
                {t("home.stats.experiences")}
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SectionHeading
              align="start"
              eyebrow={t("home.presentation")}
              title={section("about")?.[`title${locale === "ar" ? "Ar" : locale === "en" ? "En" : "Fr"}`] ?? settings.aboutTitleFr}
              text={section("about")?.[`text${locale === "ar" ? "Ar" : locale === "en" ? "En" : "Fr"}`] ?? settings.aboutTextFr}
            />
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {featuredActivities.slice(0, 4).map((activity) => (
                <li key={activity.id} className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-white/70 px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-clay-900 text-gold-400">
                    <Icon name={activity.icon} className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-clay-800">{loc(activity, "title", locale)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-clay-900 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-sand-100 transition-colors hover:bg-clay-800"
              >
                {t("cta.learnMore")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-clay-900/20 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-clay-800 transition-colors hover:border-[#25D366] hover:text-[#128C4B]"
              >
                <WhatsAppGlyph className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- ACTIVITIES ---------------- */}
      <section className="bg-sand-100/70 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Agafay · Marrakech"
            title={t("home.popularActivities")}
            text={t("activities.subtitle")}
            action={
              <Link
                href="/activities"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-clay-900/15 px-6 py-3 text-xs font-bold uppercase tracking-widest text-clay-800 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                {t("cta.viewAll")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
            }
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredActivities.map((activity, i) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                locale={locale}
                t={t}
                whatsapp={settings.whatsapp}
                delay={i * 90}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- PACKAGES ---------------- */}
      <section className="relative overflow-hidden bg-night-900 py-24 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grain opacity-[0.14]" />
        <div className="pointer-events-none absolute -top-32 end-0 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            dark
            eyebrow={t("label.badge.special")}
            title={section("packages")?.titleFr ? loc(section("packages")!, "title", locale) : t("home.packages")}
            text={t("packages.subtitle")}
            action={
              <Link
                href="/packages"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-widest text-sand-100 transition-colors hover:border-gold-500 hover:text-gold-400"
              >
                {t("cta.viewAll")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
            }
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {homePackages.map((pkg, i) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                locale={locale}
                t={t}
                whatsapp={settings.whatsapp}
                siteName={settings.siteName}
                delay={i * 90}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- DINING ---------------- */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal delay={80} className="order-2 lg:order-1">
            <SectionHeading
              align="start"
              eyebrow={t("nav.dining")}
              title={section("dining") ? loc(section("dining")!, "title", locale) : t("home.dining")}
              text={section("dining") ? loc(section("dining")!, "text", locale) : t("dining.subtitle")}
            />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {menu.categories.map((cat) => (
                <Link
                  key={cat.id}
                  href="/dining"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-white px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-gold-500"
                >
                  <span>
                    <span className="block text-sm font-bold text-clay-900">{loc(cat, "name", locale)}</span>
                    <span className="mt-0.5 block text-[11px] text-clay-600/70">
                      {cat.items.length} {locale === "fr" ? "plats" : locale === "ar" ? "أطباق" : "dishes"}
                    </span>
                  </span>
                  <Icon name="food" className="h-5 w-5 text-gold-500 transition-transform group-hover:scale-110" />
                </Link>
              ))}
            </div>
            <Link
              href="/dining"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-clay-900 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-sand-100 transition-colors hover:bg-clay-800"
            >
              {t("cta.viewAll")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Reveal>
          <Reveal className="order-1 lg:order-2">
            <div className="grid grid-cols-2 gap-4">
              <img
                src="/images/moroccan-tea.jpg"
                alt={t("nav.dining")}
                loading="lazy"
                className="h-full w-full rounded-[2rem] object-cover shadow-luxe"
              />
              <img
                src="/images/desert-dinner.jpg"
                alt={t("home.dining")}
                loading="lazy"
                className="mt-8 h-full w-full rounded-[2rem] object-cover shadow-luxe"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- WHY US ---------------- */}
      <section className="bg-sand-100/70 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={settings.siteName}
            title={section("why") ? loc(section("why")!, "title", locale) : t("home.why")}
            text={section("why") ? loc(section("why")!, "text", locale) : undefined}
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n, i) => (
              <Reveal key={n} delay={i * 70}>
                <div className="group h-full rounded-[1.75rem] border border-sand-200 bg-white p-7 transition-all hover:-translate-y-1 hover:shadow-luxe">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clay-900 text-gold-400 transition-colors group-hover:bg-gold-500 group-hover:text-night-900">
                    <Icon name={WHY_ICONS[i]} className="h-6 w-6" />
                  </span>
                  <h3 className="font-display mt-5 text-xl font-semibold text-clay-900">{t(`why.${n}.t`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-clay-700/80">{t(`why.${n}.d`)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- GALLERY ---------------- */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={t("nav.gallery")}
            title={section("gallery") ? loc(section("gallery")!, "title", locale) : t("home.gallery")}
            text={section("gallery") ? loc(section("gallery")!, "text", locale) : t("gallery.subtitle")}
            action={
              <Link
                href="/gallery"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-clay-900/15 px-6 py-3 text-xs font-bold uppercase tracking-widest text-clay-800 transition-colors hover:border-gold-500"
              >
                {t("cta.viewAll")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
              </Link>
            }
          />
          <div className="mt-14">
            <GalleryGrid
              items={gallery.slice(0, 7).map((g) => ({
                id: g.id,
                url: g.url,
                title: loc(g, "title", locale),
                description: loc(g, "description", locale),
                category: g.category,
              }))}
              dict={dict}
              allLabel={t("gallery.all")}
            />
          </div>
        </div>
      </section>

      {/* ---------------- REVIEWS ---------------- */}
      <section className="bg-sand-100/70 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="★★★★★"
            title={section("reviews") ? loc(section("reviews")!, "title", locale) : t("home.reviews")}
            text={section("reviews") ? loc(section("reviews")!, "text", locale) : undefined}
          />
          {reviews.length > 0 ? (
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 6).map((review, i) => (
                <ReviewCard key={review.id} review={review} delay={i * 80} />
              ))}
            </div>
          ) : (
            <Reveal className="mt-14">
              <p className="mx-auto max-w-xl rounded-[2rem] border border-dashed border-sand-300 bg-white/60 p-10 text-center text-sm leading-relaxed text-clay-600">
                {locale === "fr"
                  ? "Aucun avis n'a encore été publié. Les avis laissés par nos visiteurs sont validés par notre équipe avant d'apparaître ici."
                  : locale === "en"
                    ? "No review has been published yet. Reviews left by our visitors are validated by our team before appearing here."
                    : "لم يُنشر أي رأي بعد. تتم المصادقة على آراء زوارنا من طرف فريقنا قبل نشرها هنا."}
              </p>
            </Reveal>
          )}
          <div className="mx-auto mt-12 max-w-2xl">
            <ReviewForm dict={dict} />
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      {faqList.length > 0 && (
        <section className="py-24 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={t("nav.contact")}
              title={section("faq") ? loc(section("faq")!, "title", locale) : t("home.faq")}
            />
            <div className="mt-14">
              <FaqAccordion
                items={faqList.map((f) => ({ question: loc(f, "question", locale), answer: loc(f, "answer", locale) }))}
              />
            </div>
          </div>
        </section>
      )}

      {/* ---------------- BOOKING ---------------- */}
      <section id="reserver" className="relative overflow-hidden bg-night-900 py-24 sm:py-28">
        <img
          src="/images/desert-dinner.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night-900 via-night-900/85 to-night-900" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div>
            <SectionHeading
              dark
              align="start"
              eyebrow={t("nav.booking")}
              title={t("home.bookSection")}
              text={t("booking.subtitle")}
            />
            <ul className="mt-8 space-y-4">
              {[
                { icon: "mapPin", text: settings.location },
                { icon: "whatsapp", text: settings.whatsappDisplay },
                { icon: "mail", text: settings.email },
              ].map((row) => (
                <li key={row.icon} className="flex items-center gap-3 text-sm text-sand-200/80">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-gold-400">
                    {row.icon === "whatsapp" ? (
                      <WhatsAppGlyph className="h-4 w-4" />
                    ) : (
                      <Icon name={row.icon} className="h-4 w-4" />
                    )}
                  </span>
                  <span dir={row.icon === "mail" || row.icon === "whatsapp" ? "ltr" : undefined}>{row.text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <p className="tracking-luxe text-[10px] font-bold uppercase text-gold-400">
                {t("label.price")}
              </p>
              <p className="font-display mt-2 text-2xl font-semibold text-sand-100">
                {homePackages.some((p) => p.price !== null)
                  ? `${t("label.from")} ${formatPrice(
                      Math.min(
                        ...homePackages.filter((p) => p.price !== null).map((p) => Number(p.promoPrice ?? p.price)),
                      ),
                      locale,
                    )}`
                  : t("label.priceOnRequest")}
              </p>
              <p className="mt-2 text-xs text-sand-200/60">{t("footer.legal")}</p>
            </div>
          </div>
          <BookingForm
            dict={dict}
            options={bookingOptions}
            whatsappNumber={settings.whatsapp}
            siteName={settings.siteName}
            dark
          />
        </div>
      </section>
    </>
  );
}
