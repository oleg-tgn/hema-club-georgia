import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

// The one address search engines should know the site by. www and every
// other host (dev, *.vercel.app) point here through canonical links, so
// Google never counts them as separate copies of the site.
export const SITE_URL = "https://hemageorgia.com";

export const SITE_NAME = "Saint George's HEMA School";

// Open Graph wants language and region: "ru_RU", not "ru".
const OG_LOCALES: Record<string, string> = {
  en: "en_US",
  ka: "ka_GE",
  ru: "ru_RU",
};

// Every language version of one page: /en/faq, /ka/faq, /ru/faq. `path` is
// the part after the language ("" for the home page, "/faq", "/blog/x").
// x-default is the version for a visitor whose language the site lacks.
export function languageUrls(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]),
    ),
    "x-default": `${SITE_URL}/${routing.defaultLocale}${path}`,
  };
}

// The metadata every page shares, so Google reads /en/faq, /ka/faq and
// /ru/faq as one page in three languages rather than three duplicates,
// and a shared link shows the page's title and description.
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
  // Set for a blog post: it is then marked as an article.
  publishedTime?: string;
}): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;
  const common = {
    url,
    title,
    description,
    siteName: SITE_NAME,
    locale: OG_LOCALES[locale],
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
  };
}
