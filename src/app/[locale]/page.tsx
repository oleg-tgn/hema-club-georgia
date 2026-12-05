import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Welcome from "@/components/sections/Welcome";
import Schedule from "@/components/sections/Schedule";
import Join from "@/components/sections/Join";
import SchoolJsonLd from "@/components/seo/SchoolJsonLd";
import { pageMetadata, SITE_NAME } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  return pageMetadata({
    locale,
    path: "",
    title: SITE_NAME,
    description: t("metaDescription"),
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  return (
    <div className="flex flex-col gap-10 sm:gap-15 xl:gap-20">
      <SchoolJsonLd locale={locale} description={t("metaDescription")} />
      <section id="welcome">
        <Welcome />
      </section>

      <section id="schedule">
        <Schedule />
      </section>

      <section id="join">
        <Join />
      </section>
    </div>
  );
}
