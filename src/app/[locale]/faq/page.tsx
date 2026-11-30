import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import Faq from "@/components/sections/Faq";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Faq" });

  return pageMetadata({
    locale,
    path: "/faq",
    title: `${t("title")} | ${SITE_NAME}`,
    description: t("metaDescription"),
  });
}

export default function FaqPage() {
  return (
    <section className="pb-10 sm:pb-15 md:pb-20">
      <Faq />
    </section>
  );
}
