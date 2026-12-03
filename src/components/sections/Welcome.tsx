import config from "@payload-config";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import MediaSection from "../ui/MediaSection";
import WelcomeVideo from "./WelcomeVideo";

export default async function Welcome() {
  const locale = await getLocale();
  const payload = await getPayload({ config });

  const welcome = await payload.findGlobal({
    slug: "welcome-section",
    locale: locale as Locale,
  });

  return (
    <MediaSection
      title="St. George HEMA School"
      headingAs="h1"
      description={welcome.description}
      media={<WelcomeVideo />}
      mediaSide="right"
    />
  );
}
