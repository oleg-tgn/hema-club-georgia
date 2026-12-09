import { revalidatePath } from "next/cache";
import { after } from "next/server";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  GlobalConfig,
} from "payload";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";

// Pages are rebuilt right away when content changes in the admin. The site
// is small and most content (contacts, schedule) shows on several pages, so
// any change rebuilds the whole site rather than tracking which page uses
// what.
//
// A time-based revalidate of a minute made every visit to a page older than
// that re-render it in the background — a Payload start and a dozen MongoDB
// queries per visit, which used up Vercel's free CPU allowance.
function revalidateSite() {
  try {
    revalidatePath("/", "layout");
    if (CLOUDFLARE_PURGE) after(purgeCloudflarePages);
  } catch {
    // Outside a Next.js server (seed, payload CLI) there is no cache to
    // clear.
  }
}

// On production Cloudflare also keeps the pages for up to two hours (Cache
// Rule "HTML prod pages"), so clear them there too: the /en, /ru and /ka
// paths only. Images and scripts never change under the same URL and stay
// cached. The token may only purge the cache of this zone.
const CLOUDFLARE_ZONE_ID = process.env.CLOUDFLARE_ZONE_ID;
const CLOUDFLARE_PURGE_TOKEN = process.env.CLOUDFLARE_PURGE_TOKEN;
const CLOUDFLARE_PURGE =
  process.env.VERCEL_ENV === "production" &&
  Boolean(CLOUDFLARE_ZONE_ID && CLOUDFLARE_PURGE_TOKEN);

// After revalidatePath, Vercel rebuilds a page on its next visit and may
// answer that visit with the old page once. If Cloudflare stores that
// answer, the old page would stay for two more hours, so purge again once
// the pages have been rebuilt.
const REPURGE_AFTER_MS = 15_000;

async function purgeCloudflarePages() {
  await purgeCloudflare();
  await new Promise((resolve) => setTimeout(resolve, REPURGE_AFTER_MS));
  await purgeCloudflare();
}

async function purgeCloudflare() {
  const host = new URL(SITE_URL).host;
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/purge_cache`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${CLOUDFLARE_PURGE_TOKEN}`,
          "Content-Type": "application/json",
        },
        // A prefix clears every URL that starts with it: /en and /en/...
        body: JSON.stringify({
          prefixes: routing.locales.map((locale) => `${host}/${locale}`),
        }),
      },
    );
    if (!res.ok) {
      console.error(
        "Cloudflare cache purge failed:",
        res.status,
        await res.text(),
      );
    }
  } catch (error) {
    console.error("Cloudflare cache purge failed:", error);
  }
}

// Posts have drafts. The site shows only published posts, so saving a
// draft of a post that has never been published changes nothing there.
// Rebuild when the post is published now or was before (an edit, or an
// unpublish). Collections without drafts have no _status: always rebuild.
function isOnSite(doc: { _status?: string | null }) {
  return doc._status === undefined || doc._status === "published";
}

const revalidateAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
}) => {
  if (isOnSite(doc) || previousDoc?._status === "published") {
    revalidateSite();
  }
};

const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc }) => {
  if (isOnSite(doc)) revalidateSite();
};

export function withSiteRevalidation(
  collection: CollectionConfig,
): CollectionConfig {
  const hooks = collection.hooks ?? {};
  return {
    ...collection,
    hooks: {
      ...hooks,
      afterChange: [...(hooks.afterChange ?? []), revalidateAfterChange],
      afterDelete: [...(hooks.afterDelete ?? []), revalidateAfterDelete],
    },
  };
}

export function withGlobalRevalidation(global: GlobalConfig): GlobalConfig {
  const hooks = global.hooks ?? {};
  return {
    ...global,
    hooks: {
      ...hooks,
      afterChange: [...(hooks.afterChange ?? []), revalidateSite],
    },
  };
}
