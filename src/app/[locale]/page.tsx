import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Welcome from "@/components/sections/Welcome";
import WelcomeVideo from "@/components/sections/WelcomeVideo";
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

// A newspaper front page: the masthead across the width, then two columns
// divided by a rule — welcome and join on the left, the video and the
// schedule on the right. Below lg the columns are `display: contents`, so
// their blocks join one flow and `order` sets the mobile sequence: video,
// masthead, welcome, schedule, join.
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[36rem_minmax(0,1fr)] lg:gap-y-10 lg:pb-10">
      <SchoolJsonLd locale={locale} description={t("metaDescription")} />

      <header className="border-night/15 text-night order-2 mt-6 border-b pb-6 text-center sm:pb-8 lg:order-none lg:col-span-2 lg:mt-0">
        <h1 className="text-h1 font-serif leading-[1.1] font-[350] tracking-tight min-[25rem]:text-[2rem] sm:text-5xl xl:text-6xl">
          St. George HEMA School
        </h1>
        <p className="text-night/70 text-body mt-2 font-serif italic sm:mt-3 sm:text-lg">
          Historical European Martial Arts in Tbilisi
        </p>
      </header>

      <div className="contents lg:flex lg:flex-col lg:gap-12 lg:pr-12">
        <section
          id="welcome"
          className="max-w-column order-3 mx-auto mt-6 w-full sm:mt-8 lg:order-none lg:mt-0"
        >
          <Welcome />
        </section>
        <section
          id="join"
          className="order-5 mt-10 sm:mt-15 lg:order-none lg:mt-0"
        >
          <Join />
        </section>
      </div>

      <div className="lg:border-night/15 contents lg:flex lg:flex-col lg:gap-12 lg:border-l lg:pl-12">
        <div className="relative order-1 aspect-video overflow-hidden rounded-2xl lg:order-none lg:aspect-[4/3]">
          <WelcomeVideo
            src="/videos/hema-intro.webm"
            poster="/videos/hema-intro-poster.webp"
            playback="once"
          />
        </div>
        <section
          id="schedule"
          className="order-4 mt-10 sm:mt-15 lg:order-none lg:mt-0 lg:[&_.frieze]:hidden"
        >
          <Schedule />
        </section>
      </div>
    </div>
  );
}
