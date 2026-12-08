import { revalidatePath } from "next/cache";
import type { CollectionConfig, GlobalConfig } from "payload";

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
  } catch {
    // Outside a Next.js server (seed, payload CLI) there is no cache to
    // clear.
  }
}

export function withSiteRevalidation(
  collection: CollectionConfig,
): CollectionConfig {
  const hooks = collection.hooks ?? {};
  return {
    ...collection,
    hooks: {
      ...hooks,
      afterChange: [...(hooks.afterChange ?? []), revalidateSite],
      afterDelete: [...(hooks.afterDelete ?? []), revalidateSite],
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
