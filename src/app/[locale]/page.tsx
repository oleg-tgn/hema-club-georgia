import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Welcome from "@/components/sections/Welcome";
import Schedule from "@/components/sections/Schedule";
import Join from "@/components/sections/Join";
import SchoolJsonLd from "@/components/seo/SchoolJsonLd";
import { pageMetadata, SITE_NAME } from "@/lib/seo";

export const revalidate = 60;

// Padding, not a flex gap: the nav highlight (globals.css) needs the
// sections back-to-back, or it goes blank while scrolling through a gap.
const sectionGap = "pb-10 sm:pb-15 md:pb-20 xl:pb-25";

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
    <div className="flex flex-col">
      <SchoolJsonLd locale={locale} description={t("metaDescription")} />
      <section className={`pt-2.5 md:pt-5 ${sectionGap}`}>
        <Welcome />
      </section>

      <section id="schedule" className={sectionGap}>
        <Schedule />
      </section>

      <section id="join">
        <Join />
      </section>
    </div>
  );
}
