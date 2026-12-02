import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SITE_URL } from "@/lib/seo";

// Only the production domain is crawlable; dev, *.vercel.app and localhost
// are closed so they don't show up as duplicates.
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
