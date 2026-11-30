import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SITE_URL } from "@/lib/seo";

// Only the production domain is crawlable. Everything else — dev.hemageorgia.com,
// *.vercel.app deployment URLs, localhost — would show up in search as
// a duplicate of the real site, so it's closed to robots.
const PRODUCTION_HOSTS = new Set(["hemageorgia.com", "www.hemageorgia.com"]);

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host") ?? "";

  if (!PRODUCTION_HOSTS.has(host)) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
