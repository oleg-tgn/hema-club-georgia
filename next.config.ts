import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  // Otherwise `next dev` keeps writing its agent instructions into AGENTS.md.
  agentRules: false,
  // Let phones on the home Wi-Fi load dev assets (Next 16 blocks
  // cross-origin dev requests by default). Dev-only; ignored in production.
  allowedDevOrigins: ["192.168.0.*"],
  experimental: {
    // Phosphor's root export re-exports ~1500 icons; rewrite imports to
    // per-icon modules so dev doesn't compile the whole barrel.
    optimizePackageImports: ["@phosphor-icons/react"],
  },
  images: {
    // Every (image, width, format) miss is a billed Vercel transformation.
    // Uploads get a unique R2 path, so a replaced photo is a new URL and
    // caching for 31 days is safe (Next 16 default is 4 hours).
    minimumCacheTTL: 2678400,
    remotePatterns: process.env.R2_PUBLIC_URL
      ? [new URL(`${process.env.R2_PUBLIC_URL}/**`)]
      : [],
  },
  async headers() {
    // Files from public/ and the site icons keep their names when replaced,
    // unlike the hashed /_next/static files. Without this Vercel sends
    // max-age=0, so Cloudflare asks Vercel again on every request. A week
    // for browsers and Cloudflare; to change a file sooner, give it a new
    // name (or purge Cloudflare — browsers keep their copy for the week).
    const cacheControl = [
      { key: "Cache-Control", value: "public, max-age=604800" },
    ];
    return [
      ...[
        "/images/:path*",
        "/videos/:path*",
        "/icon.svg",
        "/apple-icon.png",
        "/favicon.ico",
      ].map((source) => ({ source, headers: cacheControl })),
      // Map label glyphs never change: a new font goes in a new folder (and
      // the style points to it), so browsers and Cloudflare keep a year.
      {
        source: "/map-fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // robots.txt is built per request (it depends on the domain), so
      // every crawler visit ran a function. Cloudflare keeps a copy per
      // domain for a day.
      {
        source: "/robots.txt",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withPayload(withNextIntl(nextConfig));
