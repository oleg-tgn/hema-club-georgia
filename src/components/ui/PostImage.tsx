import Image from "next/image";
import type { SerializedUploadNode } from "@payloadcms/richtext-lexical";
import type { Media } from "@/payload-types";

type Size = "full" | "medium" | "small";
type Position = "center" | "left" | "right";

// Per-image fields from collections/Posts.ts. Older images have none.
type ImageSettings = {
  size?: Size | null;
  position?: Position | null;
  caption?: string | null;
};

// Max rendered width as a share of the 576px column, for `sizes`.
// Keep in sync with --container-column and .post-figure-* in globals.css.
const COLUMN = 576;
const SHARE: Record<Size, number> = { full: 1, medium: 0.6, small: 0.4 };

export default function PostImage({
  node,
  preload = false,
}: {
  node: SerializedUploadNode;
  preload?: boolean;
}) {
  const media = node.value as Media | number | string;
  if (typeof media !== "object" || !media.url) return null;

  const settings = (node.fields ?? {}) as ImageSettings;
  const size = settings.size ?? "full";
  const position = size === "full" ? "center" : (settings.position ?? "center");
  const caption = settings.caption?.trim();
  const maxWidth = Math.round(COLUMN * SHARE[size]);

  return (
    <figure
      className={`post-figure post-figure-${size} post-figure-${position}`}
    >
      <Image
        src={media.url}
        alt={media.alt ?? ""}
        width={media.width ?? 1600}
        height={media.height ?? 1200}
        preload={preload}
        sizes={`(min-width: ${maxWidth}px) ${maxWidth}px, 100vw`}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
