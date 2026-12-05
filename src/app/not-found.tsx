import Link from "next/link";
import { Icon } from "@/components/ui/Icons";
import { getDict, getLocale, makeT } from "@/lib/i18n";

export default async function NotFound() {
  const locale = await getLocale();
  const t = makeT(locale);
  const dict = getDict(locale);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-night-900 px-6 text-center">
      <p className="font-display text-8xl font-bold text-gold-500">404</p>
      <h1 className="font-display mt-4 text-3xl font-semibold text-sand-100">{t("notfound.title")}</h1>
      <p className="mt-3 max-w-md text-sm text-sand-200/70">{t("notfound.text")}</p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold-500 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-night-900"
      >
        <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" /> {dict["nav.home"]}
      </Link>
    </div>
  );
}
