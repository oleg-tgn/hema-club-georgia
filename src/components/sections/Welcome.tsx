import config from "@payload-config";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import WelcomeVideo from "./WelcomeVideo";
import HomeTextSectionProps from "../ui/HomeTextSection";

// A frontispiece: the video is a plate as wide as the page container, the
// title and text sit under it in the text column, like a caption.
export default async function Welcome() {
  const locale = await getLocale();
  const payload = await getPayload({ config });

  const welcome = await payload.findGlobal({
    slug: "welcome-section",
    locale: locale as Locale,
  });

  return (
    <div className="text-night flex w-full flex-col items-center gap-8 lg:gap-12">
      <div className="welcome-video-frame">
        <WelcomeVideo />
      </div>

      <HomeTextSectionProps
        title="St. George HEMA School"
        headingAs="h1"
        description={welcome.description}
      />
    </div>
  );
}
