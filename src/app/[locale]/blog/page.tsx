import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import Blog from "@/components/sections/Blog";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });

  return pageMetadata({
    locale,
    path: "/blog",
    title: `${t("title")} | ${SITE_NAME}`,
    description: t("metaDescription"),
  });
}

export default function BlogPage() {
  return (
    <section className="pb-10 sm:pb-15 md:pb-20">
      <Blog />
    </section>
  );
}
