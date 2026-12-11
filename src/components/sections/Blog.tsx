import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Post } from "@/payload-types";
import { previewOf } from "@/lib/posts";
import { typography } from "@/lib/typography";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import Heading from "../ui/Heading";
import PostDateline from "../ui/PostDateline";

function PostEntry({
  post,
  locale,
  readMore,
}: {
  post: Post;
  locale: string;
  readMore: string;
}) {
  const preview = previewOf(post);
  const href = `/blog/${post.slug}`;

  return (
    <article className="border-night/15 flex flex-col gap-3 border-t py-8 first:border-t-0 first:pt-0">
      <PostDateline post={post} locale={locale} />
      <Heading as="h3">
        <Link href={href} className="hover:text-gold-200 transition-colors">
          {post.title}
        </Link>
      </Heading>
      {preview && (
        <p className="text-night/85 font-text text-body text-pretty">
          {typography(preview, locale)}
        </p>
      )}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="text-gold-200 hover-underline -mt-1 flex items-center gap-1 self-start text-base font-medium"
      >
        {readMore}
        <ArrowRightIcon
          size={16}
          weight="bold"
          className="translate-y-[1.5px]"
        />
      </Link>
    </article>
  );
}

export default async function Blog() {
  const locale = await getLocale();
  const t = await getTranslations("Blog");

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "posts",
    depth: 1,
    limit: 200,
    sort: "-publishedAt",
    locale: locale as Locale,
    where: { _status: { equals: "published" } },
  });

  return (
    <div className="flex flex-col items-center">
      <Heading as="h1" className="mb-5 text-center md:mb-10">
        {t("title")}
      </Heading>
      <div className="max-w-column flex w-full flex-col">
        {docs.length === 0 && (
          <p className="text-asphalt text-center">{t("empty")}</p>
        )}
        {docs.map((post) => (
          <PostEntry
            key={post.id}
            post={post}
            locale={locale}
            readMore={t("readMore")}
          />
        ))}
      </div>
    </div>
  );
}
