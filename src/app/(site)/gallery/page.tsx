import type { Metadata } from "next";
import Link from "next/link";
import GalleryGrid from "@/components/site/GalleryGrid";
import { SectionHeading } from "@/components/site/Cards";
import PageHero from "@/components/site/PageHero";
import { Icon } from "@/components/ui/Icons";
import { getDict, getLocale, loc, makeT } from "@/lib/i18n";
import { getGallery, getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.gallery"),
    description:
      locale === "fr"
        ? "Galerie photos du désert d'Agafay : dunes de pierre, chameaux, quad, buggy, camp berbère, thé marocain et couchers de soleil."
        : locale === "en"
          ? "Photo gallery of the Agafay desert: stone dunes, camels, quad, buggy, Berber camp, Moroccan tea and sunsets."
          : "معرض صور صحراء أكافاي: كثبان صخرية، جمال، دراجات رباعية، باغي، مخيم بربري، شاي مغربي وغروب الشمس.",
    alternates: { canonical: "/gallery" },
  };
}

export default async function GalleryPage() {
  const [locale, settings, gallery] = await Promise.all([getLocale(), getSettings(), getGallery()]);
  const t = makeT(locale);
  const dict = getDict(locale);

  return (
    <>
      <PageHero
        image="/images/hero-agafay.jpg"
        eyebrow={settings.siteName}
        title={t("gallery.title")}
        text={t("gallery.subtitle")}
      />

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {gallery.length === 0 ? (
            <p className="rounded-[2rem] border border-dashed border-sand-300 p-12 text-center text-sm text-clay-600">
              {locale === "fr"
                ? "La galerie sera bientôt remplie par notre équipe."
                : locale === "en"
                  ? "The gallery will soon be filled by our team."
                  : "سيتم ملء المعرض قريباً من طرف فريقنا."}
            </p>
          ) : (
            <GalleryGrid
              items={gallery.map((g) => ({
                id: g.id,
                url: g.url,
                title: loc(g, "title", locale),
                description: loc(g, "description", locale),
                category: g.category,
              }))}
              dict={dict}
              allLabel={t("gallery.all")}
            />
          )}

          {settings.instagram && (
            <div className="mt-16 flex justify-center">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-full border border-clay-900/15 px-7 py-4 text-xs font-bold uppercase tracking-widest text-clay-800 transition-colors hover:border-gold-500 hover:text-gold-600"
              >
                <Icon name="instagram" className="h-4 w-4" /> Instagram
              </a>
            </div>
          )}

          <div className="mt-16 text-center">
            <SectionHeading eyebrow={t("nav.booking")} title={t("home.bookSection")} />
            <Link
              href="/booking"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-clay-900 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-sand-100 transition-colors hover:bg-clay-800"
            >
              {t("cta.book")} <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
