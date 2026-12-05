import type { Metadata } from "next";
import Link from "next/link";
import { PackageCard, SectionHeading } from "@/components/site/Cards";
import PageHero from "@/components/site/PageHero";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getLocale, loc, makeT } from "@/lib/i18n";
import { getPackages, getSettings } from "@/lib/queries";
import { waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.packages"),
    description:
      locale === "fr"
        ? "Forfaits désert d'Agafay : découverte, aventure quad, buggy, hospitalité marocaine, expérience ultime, coucher de soleil et expérience privée sur mesure."
        : locale === "en"
          ? "Agafay desert packages: discovery, quad adventure, buggy, Moroccan hospitality, ultimate experience, sunset and tailor-made private experience."
          : "باقات صحراء أكافاي: اكتشاف، مغامرة بالدراجة الرباعية، باغي، ضيافة مغربية، تجربة كاملة، غروب الشمس وتجربة خاصة حسب الطلب.",
    alternates: { canonical: "/packages" },
  };
}

export default async function PackagesPage() {
  const [locale, settings, list] = await Promise.all([getLocale(), getSettings(), getPackages()]);
  const t = makeT(locale);
  const privatePkg = list.find((p) => p.slug.includes("privee") || p.slug.includes("private"));
  const others = privatePkg ? list.filter((p) => p.id !== privatePkg.id) : list;

  const wa = waLink(
    settings.whatsapp,
    privatePkg
      ? `Bonjour ${settings.siteName}, je souhaite organiser une expérience privée dans le désert. Merci de me proposer un programme et un tarif personnalisés.`
      : `Bonjour ${settings.siteName}, je souhaite réserver un forfait. Merci de me communiquer les disponibilités.`,
  );

  return (
    <>
      <PageHero
        image="/images/camel-trek.jpg"
        eyebrow={t("label.badge.special")}
        title={t("packages.title")}
        text={t("packages.subtitle")}
      />

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {others.length === 0 ? (
            <p className="rounded-[2rem] border border-dashed border-sand-300 p-12 text-center text-sm text-clay-600">
              {locale === "fr"
                ? "Nos forfaits seront publiés prochainement."
                : locale === "en"
                  ? "Our packages will be published soon."
                  : "ستنشر باقاتنا قريباً."}
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {others.map((pkg, i) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  locale={locale}
                  t={t}
                  whatsapp={settings.whatsapp}
                  siteName={settings.siteName}
                  delay={i * 80}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {privatePkg && (
        <section className="relative overflow-hidden bg-clay-900 py-20">
          <img
            src={privatePkg.image ?? "/images/desert-dinner.jpg"}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <Reveal>
              <SectionHeading
                dark
                align="start"
                eyebrow={t("label.badge.special")}
                title={loc(privatePkg, "title", locale)}
                text={loc(privatePkg, "description", locale)}
              />
            </Reveal>
            <Reveal delay={120} className="rounded-[2rem] border border-white/12 bg-night-900/60 p-8 backdrop-blur">
              <ul className="grid gap-3">
                {((privatePkg.includes as Array<Record<string, string>>) ?? []).map((inc, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-sand-200/85">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <span>{inc[locale] || inc.fr}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition-transform hover:scale-[1.02]"
                >
                  <WhatsAppGlyph className="h-4 w-4" /> {t("cta.whatsapp")}
                </a>
                <Link
                  href={`/booking?type=package&item=${encodeURIComponent(loc(privatePkg, "title", locale))}`}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/25 px-6 py-4 text-xs font-bold uppercase tracking-widest text-sand-100 transition-colors hover:border-gold-400 hover:text-gold-300"
                >
                  {t("cta.bookNow")}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
