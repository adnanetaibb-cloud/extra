import type { Metadata } from "next";
import Link from "next/link";
import BookingForm from "@/components/site/BookingForm";
import PageHero from "@/components/site/PageHero";
import { Icon, WhatsAppGlyph } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { getDict, getLocale, loc, makeT } from "@/lib/i18n";
import { getActivities, getPackages, getSettings } from "@/lib/queries";
import { waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = makeT(locale);
  return {
    title: t("nav.booking"),
    description:
      "Réservez votre expérience dans le désert d'Agafay : formulaire de demande, référence unique et confirmation par notre équipe.",
    alternates: { canonical: "/booking" },
  };
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; item?: string }>;
}) {
  const [locale, settings, allActivities, allPackages, params] = await Promise.all([
    getLocale(),
    getSettings(),
    getActivities(),
    getPackages(),
    searchParams,
  ]);
  const t = makeT(locale);
  const dict = getDict(locale);

  const options = [
    ...allPackages.map((p) => ({ id: p.id, label: loc(p, "title", locale), type: "package" as const })),
    ...allActivities.map((a) => ({ id: a.id, label: loc(a, "title", locale), type: "activity" as const })),
  ];

  const wa = waLink(
    settings.whatsapp,
    params.item
      ? `Bonjour ${settings.siteName}, je souhaite réserver « ${params.item} ». Merci de me communiquer les disponibilités.`
      : `Bonjour ${settings.siteName}, je souhaite réserver une expérience dans le désert d'Agafay.`,
  );

  const steps =
    locale === "ar"
      ? [
          { t: "أرسل طلبك", d: "املأ الاستمارة أو راسلنا عبر واتساب." },
          { t: "رقم مرجعي", d: "تحصل فوراً على رقم مرجعي لطلبك." },
          { t: "تأكيد فريقنا", d: "نتصل بك لتأكيد التوفر والتفاصيل." },
          { t: "استمتع بالتجربة", d: "نلتقي في المخيم في اليوم المحدد." },
        ]
      : locale === "en"
        ? [
            { t: "Send your request", d: "Fill in the form or message us on WhatsApp." },
            { t: "Unique reference", d: "You instantly receive a booking reference." },
            { t: "Team confirmation", d: "We contact you to confirm availability and details." },
            { t: "Enjoy the desert", d: "We meet at the camp on the agreed day." },
          ]
        : [
            { t: "Envoyez votre demande", d: "Remplissez le formulaire ou écrivez-nous sur WhatsApp." },
            { t: "Référence unique", d: "Vous recevez immédiatement une référence de réservation." },
            { t: "Confirmation de l'équipe", d: "Nous vous contactons pour confirmer les disponibilités." },
            { t: "Profitez du désert", d: "Rendez-vous au camp le jour convenu." },
          ];

  return (
    <>
      <PageHero
        image="/images/hero-agafay.jpg"
        eyebrow={settings.siteName}
        title={t("booking.title")}
        text={t("booking.subtitle")}
      />

      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <Reveal className="space-y-4">
            <div className="rounded-[2rem] border border-sand-200 bg-white p-7">
              <p className="tracking-luxe text-[10px] font-bold uppercase text-clay-600">
                {locale === "fr" ? "Comment ça marche" : locale === "en" ? "How it works" : "كيف يتم الحجز"}
              </p>
              <ol className="mt-6 space-y-5">
                {steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-clay-900 text-sm font-bold text-gold-400">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-clay-900">{step.t}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-clay-700/80">{step.d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-[2rem] border border-sand-200 bg-sand-100/70 p-7">
              <p className="tracking-luxe text-[10px] font-bold uppercase text-clay-600">{t("contact.info")}</p>
              <ul className="mt-5 space-y-3 text-sm text-clay-800">
                <li className="flex items-center gap-3">
                  <Icon name="mapPin" className="h-4 w-4 text-gold-600" /> {settings.location}
                </li>
                <li className="flex items-center gap-3">
                  <Icon name="mail" className="h-4 w-4 text-gold-600" /> {settings.email}
                </li>
              </ul>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition-transform hover:scale-[1.02]"
              >
                <WhatsAppGlyph className="h-4 w-4" /> {t("cta.whatsapp")}
              </a>
              <Link
                href="/packages"
                className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-sand-300 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-clay-800 transition-colors hover:border-gold-500"
              >
                {t("nav.packages")}
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <BookingForm
              dict={dict}
              options={options}
              initialType={params.type}
              initialItem={params.item}
              whatsappNumber={settings.whatsapp}
              siteName={settings.siteName}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
