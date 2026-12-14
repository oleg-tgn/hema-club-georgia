import type { Metadata } from "next";
import config from "@payload-config";
import TypesetRichText from "@/components/ui/TypesetRichText";
import { getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import type { Home } from "@/payload-types";
import WelcomeVideo from "@/components/sections/WelcomeVideo";
import Schedule from "@/components/sections/Schedule";
import PlaceMap from "@/components/map/PlaceMap";
import Heading from "@/components/ui/Heading";
import SchoolJsonLd from "@/components/seo/SchoolJsonLd";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import { Ponomar, UnifrakturCook } from "next/font/google";

// The drop caps' faces (see .drop-cap in globals.css), each set on its own
// locale's welcome section. Only on the home page, so other pages don't load
// them.
const cook = UnifrakturCook({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-cook",
});
const ponomar = Ponomar({
  weight: "400",
  subsets: ["cyrillic"],
  variable: "--font-ponomar",
});
const dropCapFace: Partial<Record<Locale, string>> = {
  en: cook.variable,
  ru: ponomar.variable,
};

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
  const payload = await getPayload({ config });
  const home = await payload.findGlobal({
    slug: "home",
    locale: locale as Locale,
  });

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[36rem_minmax(0,1fr)] lg:gap-y-10 lg:pb-10 xl:grid-cols-[40rem_minmax(0,1fr)]">
      <SchoolJsonLd locale={locale} description={t("metaDescription")} />

      <Masthead />

      <div className="contents lg:flex lg:flex-col lg:gap-12 lg:pr-12 xl:pr-16">
        <WelcomeSection welcome={home.welcome} locale={locale as Locale} />
        <JoinSection join={home.join} locale={locale as Locale} />
      </div>

      <div className="lg:border-night/15 contents lg:flex lg:flex-col lg:gap-12 lg:border-l lg:pl-12 xl:pl-16">
        <IntroVideo />
        <ScheduleSection />
      </div>
    </div>
  );
}

function Masthead() {
  return (
    <hgroup className="border-night/15 text-night order-2 mt-6 flex flex-col gap-2 border-b pb-6 text-center sm:gap-3 sm:pb-8 lg:order-0 lg:col-span-2 lg:mt-0">
      <h1 className="home-title">St. George HEMA School</h1>
      <p className="text-night/70 text-body font-serif italic sm:text-lg">
        Historical European Martial Arts in Tbilisi
      </p>
    </hgroup>
  );
}

// The welcome text under the masthead. Opens with a drop cap, like the first
// article on a newspaper's front page.
function WelcomeSection({
  welcome,
  locale,
}: {
  welcome: Home["welcome"];
  locale: Locale;
}) {
  if (!welcome?.description) return null;

  return (
    <section
      id="welcome"
      className={`max-w-column order-3 mx-auto mt-6 w-full sm:mt-8 lg:order-0 lg:mt-0 ${dropCapFace[locale] ?? ""}`}
    >
      <TypesetRichText
        data={welcome.description}
        className="rich-text drop-cap"
      />
    </section>
  );
}

// Text keeps to the column; the map takes the whole width, like the video.
async function JoinSection({
  join,
  locale,
}: {
  join: Home["join"];
  locale: Locale;
}) {
  const payload = await getPayload({ config });
  const contacts = await payload.findGlobal({ slug: "contacts", locale });

  return (
    <section
      id="join"
      className="max-w-column text-night order-5 mx-auto mt-10 flex flex-col gap-10 sm:mt-15 lg:order-0 lg:mt-0"
    >
      <div className="flex w-full flex-col gap-4">
        <Heading as="h2" className="text-center">
          {join.title}
        </Heading>
        {join.description && (
          <TypesetRichText data={join.description} className="rich-text" />
        )}
      </div>
      <div className="relative aspect-3/2 overflow-hidden rounded-2xl">
        <PlaceMap
          position={CLUB_POSITION}
          embedSrc={mapEmbedSrc(join.googleMapEmbed, locale)}
          title={join.title}
          placeHref={contacts.googleMapLink}
          locale={locale}
        />
      </div>
    </section>
  );
}

// The club's building, until it moves to the admin. The embed link's centre
// was some metres off, out in the road, so the pin's point is set here.
// Google puts the entrance at 41.710552, 44.804000; OpenStreetMap draws the
// building a few metres further east, so the point is nudged east (~8 m) to
// sit on it.
const CLUB_POSITION = { lat: 41.710552, lng: 44.8041 };

// `googleMapEmbed` is the src of Google's "Share → Embed a map" iframe (the URL
// only, not the tag). The interface language is the `!1s<lang>!2s<region>` part
// of the `!3m2`/`!5m2` blocks; swap it for the page locale.
function mapEmbedSrc(src: string, locale: string) {
  return src.replace(/!1s[a-z]{2}!2s/g, `!1s${locale}!2s`);
}

function IntroVideo() {
  return (
    <div className="relative order-1 aspect-video overflow-hidden rounded-2xl lg:order-0 lg:aspect-16/10">
      <WelcomeVideo
        src="/videos/hema-intro.webm"
        poster="/videos/hema-intro-poster.webp"
        playback="once"
      />
    </div>
  );
}

function ScheduleSection() {
  return (
    <section
      id="schedule"
      className="order-4 mt-10 sm:mt-15 lg:order-0 lg:mt-0 lg:[&_.frieze]:hidden"
    >
      <Schedule />
    </section>
  );
}
