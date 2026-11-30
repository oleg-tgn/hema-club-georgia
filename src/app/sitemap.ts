import config from "@payload-config";
import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import { routing } from "@/i18n/routing";
import { languageUrls, SITE_URL } from "@/lib/seo";

// Rebuilt at most once an hour, so a newly published post shows up here
// without a deploy.
export const revalidate = 3600;

// The site's pages (the part after the language).
const PAGES = ["", "/instructors", "/tournaments", "/gallery", "/blog", "/faq"];

// Every page in every language, each listing its other language versions,
// plus every published post. Search engines find it through robots.txt.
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
