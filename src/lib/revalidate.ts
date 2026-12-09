import { revalidatePath } from "next/cache";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  GlobalConfig,
} from "payload";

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
