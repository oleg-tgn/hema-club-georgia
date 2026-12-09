import { getLocale, getTranslations } from "next-intl/server";
import {
  RichText,
  type JSXConvertersFunction,
} from "@payloadcms/richtext-lexical/react";
import { Link } from "@/i18n/navigation";
import { outlineOf } from "@/lib/posts";
import type { Post as PostDoc } from "@/payload-types";
import Heading from "../ui/Heading";
import PostContents, { sectionTimeline } from "../ui/PostContents";
import PostDateline from "../ui/PostDateline";
import PostContentsMenu from "../ui/PostContentsMenu";
import PostImage from "../ui/PostImage";
import Tailpiece from "../ui/Tailpiece";

type Content = PostDoc["content"];

// Subheadings get the outline's ids, so contents links can target them.
function convertersWith(
  ids: Map<object, string>,
  eager: object | undefined,
): JSXConvertersFunction {
  return ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const Tag = node.tag;
      return (
        <Tag id={ids.get(node)}>{nodesToJSX({ nodes: node.children })}</Tag>
      );
    },
    upload: ({ node }) => <PostImage node={node} preload={node === eager} />,
  });
}

// An image in the first few blocks is likely above the fold: preload it.
function firstScreenImage(content: Content): object | undefined {
  return content.root.children
    .slice(0, 3)
    .find((node) => node.type === "upload");
}

// Splits the content before each outlined heading: the opening (may be
// empty), then one part per subheading.
function splitAt(content: Content, ids: Map<object, string>): Content[] {
  const parts: Content["root"]["children"][] = [[]];
  for (const node of content.root.children) {
    if (ids.has(node)) parts.push([]);
    parts[parts.length - 1].push(node);
  }
  return parts.map((children) => ({
    root: { ...content.root, children },
  }));
}

export default async function Post({ post }: { post: PostDoc }) {
  const locale = await getLocale();
  const t = await getTranslations("Blog");

  const outline = outlineOf(post);
  const converters = convertersWith(
    outline.ids,
    firstScreenImage(post.content),
  );
  const showContents = post.showContents && outline.items.length >= 2;

  const heading = (
    <header className="flex flex-col items-center gap-4 text-center">
      <Heading as="h1">{post.title}</Heading>
      <PostDateline post={post} locale={locale} />
    </header>
  );

  // Each part is a view-timeline for its contents link (globals.css).
  const [opening, ...sections] = showContents
    ? splitAt(post.content, outline.ids)
    : [];

  const article = (
    <article className="max-w-column mx-auto flex w-full flex-col gap-8 xl:col-start-2 xl:row-start-1">
      {showContents ? (
        <div>
          <div
            className="post-part flex flex-col gap-8"
            style={{ viewTimelineName: sectionTimeline(0) }}
          >
            {heading}
            {opening.root.children.length > 0 && (
              <RichText
                data={opening}
                converters={converters}
                className="rich-text post-body"
              />
            )}
          </div>
          <div className="rich-text post-body">
            {sections.map((part, i) => (
              <section
                key={i}
                className="post-part"
                style={{ viewTimelineName: sectionTimeline(i + 1) }}
              >
                <RichText
                  data={part}
                  converters={converters}
                  disableContainer
                />
              </section>
            ))}
          </div>
        </div>
      ) : (
        <>
          {heading}
          <RichText
            data={post.content}
            converters={converters}
            className="rich-text post-body"
          />
        </>
      )}
      <Tailpiece />
      <Link
        href="/blog"
        className="text-night hover:text-gold-200 self-center text-sm font-medium transition-colors"
      >
        {t("allPosts")}
      </Link>
    </article>
  );

  if (!showContents) return article;

  // The title is the first entry: it links to the top and is active
  // while the opening is read.
  const contents = [
    { id: "top", text: post.title, level: 2 as const },
    ...outline.items,
  ];

  // The middle column keeps the text centred as without contents;
  // timeline-scope lets the contents links see the parts' timelines.
  return (
    <div
      className="xl:grid xl:grid-cols-[1fr_minmax(0,var(--container-column))_1fr] xl:gap-x-16"
      style={{
        timelineScope: contents.map((_, i) => sectionTimeline(i)).join(),
      }}
    >
      <PostContents
        items={contents}
        label={t("contents")}
        className="sticky top-[calc(var(--header-height)+0.75rem)] hidden max-h-[calc(100vh-var(--header-height)-1.5rem)] max-w-64 self-start justify-self-end overflow-y-auto xl:col-start-1 xl:row-start-1 xl:block"
      />
      {article}
      <PostContentsMenu items={contents} label={t("contents")} />
    </div>
  );
}
