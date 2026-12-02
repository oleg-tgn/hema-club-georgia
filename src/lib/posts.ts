import config from "@payload-config";
import { getPayload } from "payload";
import { cache } from "react";
import type { Locale } from "@/i18n/routing";
import type { Post } from "@/payload-types";

// Cached per request: the page and generateMetadata share one fetch.
export const getPost = cache(async (slug: string, locale: string) => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "posts",
    depth: 2,
    limit: 1,
    locale: locale as Locale,
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
  });
  return docs[0] ?? null;
});

// Slugs are not localized.
export async function getPostSlugs(): Promise<string[]> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "posts",
    depth: 0,
    pagination: false,
    select: { slug: true },
    where: { _status: { equals: "published" } },
  });
  return docs.flatMap((post) => (post.slug ? [post.slug] : []));
}

export function authorOf(post: Post): string | null {
  if (post.author && typeof post.author === "object") return post.author.name;
  return post.guestAuthor || null;
}

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] };

function textOf(node: LexicalNode): string {
  if (typeof node.text === "string") return node.text;
  return (node.children ?? []).map(textOf).join("");
}

// The lead, or else the first non-empty paragraph in full.
export function previewOf(post: Post): string | null {
  if (post.lead) return post.lead;
  const nodes = post.content.root.children as LexicalNode[];
  for (const node of nodes) {
    if (node.type !== "paragraph") continue;
    const text = textOf(node).trim();
    if (text) return text;
  }
  return null;
}

export type OutlineItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

// Keeps letters of any script, so ru/ka headings get readable ids.
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

// h2/h3 subheadings with unique ids. `ids` is keyed by the heading node,
// so the renderer can put the same ids on the headings.
export function outlineOf(post: Post): {
  items: OutlineItem[];
  ids: Map<object, string>;
} {
  const items: OutlineItem[] = [];
  const ids = new Map<object, string>();
  const used = new Set<string>();
  const nodes = post.content.root.children as (LexicalNode & {
    tag?: string;
  })[];

  for (const node of nodes) {
    if (node.type !== "heading" || (node.tag !== "h2" && node.tag !== "h3")) {
      continue;
    }
    const text = textOf(node).trim();
    if (!text) continue;

    const base = slugify(text) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);

    ids.set(node, id);
    items.push({ id, text, level: node.tag === "h2" ? 2 : 3 });
  }
  return { items, ids };
}
