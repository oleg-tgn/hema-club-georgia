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
    remotePatterns: process.env.R2_PUBLIC_URL
      ? [new URL(`${process.env.R2_PUBLIC_URL}/**`)]
      : [],
  },
};

const withNextIntl = createNextIntlPlugin();

export default withPayload(withNextIntl(nextConfig));
