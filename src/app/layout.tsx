import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { getLocale, isRtl } from "@/lib/i18n";
import { getSettings } from "@/lib/queries";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#100d0b",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title = settings?.seoTitle ?? "Agafay Hamdan Desert";
  const description = settings?.seoDescription ?? "";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: {
      default: title,
      template: `%s — ${settings?.siteName ?? "Agafay Hamdan Desert"}`,
    },
    description,
    keywords: settings?.seoKeywords?.split(",").map((k) => k.trim()) ?? [],
    applicationName: settings?.siteName ?? "Agafay Hamdan Desert",
    openGraph: {
      type: "website",
      siteName: settings?.siteName ?? "Agafay Hamdan Desert",
      title,
      description,
      images: [{ url: settings?.ogImage ?? "/images/hero-agafay.jpg", width: 1600, height: 900 }],
      locale: "fr_MA",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [settings?.ogImage ?? "/images/hero-agafay.jpg"],
    },
    robots: { index: true, follow: true },
      verification: {
    google: "1e6Ox8Sv3JQq4cl_4020JIbppnFRgRYDsFxVmiXT7Q8",
  },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const rtl = isRtl(locale);
  return (
    <html lang={locale} dir={rtl ? "rtl" : "ltr"}>
      <body className={rtl ? "bg-sand-50 text-night-900 antialiased" : "bg-sand-50 text-night-900 antialiased"} dir={rtl ? "rtl" : "ltr"}>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Manrope:wght@300;400;500;600;700;800&family=Cairo:wght@300;400;600;700&display=swap"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {children}
      </body>
    </html>
  );
}
