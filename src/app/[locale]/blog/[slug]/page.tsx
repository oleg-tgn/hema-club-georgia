import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPostSlugs, previewOf } from "@/lib/posts";
import Post from "@/components/sections/Post";
import { pageMetadata, SITE_NAME } from "@/lib/seo";

export const revalidate = 60;

// Without it the route is never cached. Posts published later are built
// on first visit.
export async function generateStaticParams() {
  return (await getPostSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);
  if (!post) return {};

  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: `${post.title} | ${SITE_NAME}`,
    description: previewOf(post) ?? undefined,
    publishedTime: post.publishedAt,
  });
}

export default async function PostPage({
  params,
}: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  const post = await getPost(slug, locale);
  if (!post) notFound();

  return (
    <section className="pb-10 sm:pb-15 md:pb-20">
      <Post post={post} />
    </section>
  );
}
