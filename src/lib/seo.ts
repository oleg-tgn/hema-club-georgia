import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

// Canonical origin for every host (www, dev, *.vercel.app).
export const SITE_URL = "https://hemageorgia.com";

export const SITE_NAME = "Saint George's HEMA School";

// Open Graph wants language and region: "ru_RU", not "ru".
const OG_LOCALES: Record<string, string> = {
  en: "en_US",
  ka: "ka_GE",
  ru: "ru_RU",
};

// hreflang map for a path after the locale ("" for home, "/faq", ...).
export function languageUrls(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]),
    ),
    "x-default": `${SITE_URL}/${routing.defaultLocale}${path}`,
  };
}

// Link preview picture for messengers and social networks, the same on every
// page. Set here and not as an opengraph-image file: a page's own openGraph
// replaces the parent's whole, so a file in [locale] showed only on the home
// page. Served from public/ with a week's cache: to replace the picture,
// give the new file a new name.
const OG_IMAGE = {
  url: "/images/og/site.png",
  width: 1200,
  height: 630,
  alt: "St. George HEMA School: Historical European Martial Arts in Tbilisi",
};

// Canonical, hreflang alternates and Open Graph for a page.
export function pageMetadata({
  locale,
  path,
  title,
  description,
  publishedTime,
}: {
  locale: string;
  path: string;
  title: string;
  description?: string;
  // Blog posts only: makes og:type "article".
  publishedTime?: string;
}): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;
  const common = {
    url,
    title,
    description,
    siteName: SITE_NAME,
    locale: OG_LOCALES[locale],
    images: [OG_IMAGE],
  };

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageUrls(path),
    },
    openGraph: publishedTime
      ? { ...common, type: "article", publishedTime }
      : { ...common, type: "website" },
    twitter: { card: "summary_large_image" },
  };
}
