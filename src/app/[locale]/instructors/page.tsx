import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import Instructors from "@/components/sections/Instructors";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/instructors">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Instructors" });

  return pageMetadata({
    locale,
    path: "/instructors",
    title: `${t("title")} | ${SITE_NAME}`,
    description: t("metaDescription"),
  });
}

export default function InstructorsPage() {
  return (
    <section className="pb-10 sm:pb-15 md:pb-20">
      <Instructors />
    </section>
  );
}
