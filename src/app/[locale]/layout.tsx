import type { Metadata } from "next";
import {
  Manrope,
  Literata,
  Noto_Sans_Georgian,
  Noto_Serif_Georgian,
} from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "../globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

// opsz axis: one family for headings and text.
const literata = Literata({
  variable: "--font-literata",
  axes: ["opsz"],
  style: ["normal", "italic"],
  subsets: ["latin", "cyrillic"],
});

const notoSansGeorgian = Noto_Sans_Georgian({
  variable: "--font-noto-sans-georgian",
  subsets: ["georgian"],
});

const notoSerifGeorgian = Noto_Serif_Georgian({
  variable: "--font-noto-serif-georgian",
  subsets: ["georgian"],
});

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  // Defaults; pages override via pageMetadata (lib/seo.ts).
  return {
    metadataBase: new URL(SITE_URL),
    title: SITE_NAME,
    description: t("metaDescription"),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      className={`${manrope.variable} ${literata.variable} ${notoSansGeorgian.variable} ${notoSerifGeorgian.variable} h-full`}
    >
      <body className="bg-paper-100 flex min-h-full flex-col text-black">
        <NextIntlClientProvider>
          <Header />
          <main className="flex-1 pt-[calc(var(--header-height)+var(--page-gap))]">
            <Container>{children}</Container>
          </main>
          <Footer />
          <GoogleAnalytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
