import config from "@payload-config";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import WelcomeVideo from "./WelcomeVideo";
import HomeTextSection from "../ui/HomeTextSection";

export default async function Welcome() {
  const locale = await getLocale();
  const payload = await getPayload({ config });

  const welcome = await payload.findGlobal({
    slug: "welcome-section",
    locale: locale as Locale,
  });

  return (
    <div className="text-night flex w-full flex-col items-center gap-6">
      <div className="media-frame">
        <WelcomeVideo />
      </div>

      <HomeTextSection
        title="St. George HEMA School"
        headingAs="h1"
        description={welcome.description}
        tailpiece
      />
    </div>
  );
}
