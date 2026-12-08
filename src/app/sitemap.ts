import config from "@payload-config";
import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import { routing } from "@/i18n/routing";
import { languageUrls, SITE_URL } from "@/lib/seo";

// A day, same as the pages (app/[locale]/layout.tsx). A plain number:
// Next.js reads it at build time without running code.
export const revalidate = 86400;

const PAGES = ["", "/instructors", "/tournaments", "/gallery", "/blog", "/faq"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const { docs: posts } = await payload.find({
    collection: "posts",
    depth: 0,
    pagination: false,
    select: { slug: true, updatedAt: true },
    where: { _status: { equals: "published" } },
  });

  const entries: { path: string; lastModified?: string }[] = [
    ...PAGES.map((path) => ({ path })),
    ...posts.flatMap((post) =>
      post.slug
        ? [{ path: `/blog/${post.slug}`, lastModified: post.updatedAt }]
        : [],
    ),
  ];

  return entries.flatMap(({ path, lastModified }) => {
    const languages = languageUrls(path);
    return routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified,
      alternates: { languages },
    }));
  });
}
