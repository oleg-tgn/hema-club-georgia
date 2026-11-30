import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import Gallery from "@/components/sections/Gallery";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Gallery" });

  return pageMetadata({
    locale,
    path: "/gallery",
    title: `${t("title")} | ${SITE_NAME}`,
    description: t("metaDescription"),
  });
}

export default function GalleryPage() {
  return (
    <section className="pb-10 sm:pb-15 md:pb-20">
      <Gallery />
    </section>
  );
}
