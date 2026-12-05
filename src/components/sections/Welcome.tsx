import config from "@payload-config";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Locale } from "@/i18n/routing";
import Heading from "../ui/Heading";
import WelcomeVideo from "./WelcomeVideo";

// A frontispiece: the video is a plate wider than the page container, the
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
      {/* Footage is shot full length: the 2:1 crop is lifted to keep heads. */}
      <div className="aspect-[2/1] max-h-[55vh] w-[min(100vw-2rem,80rem)] shrink-0 overflow-hidden rounded-2xl [&_video]:object-[50%_35%]">
        <WelcomeVideo />
      </div>

      <div className="flex w-full max-w-160 flex-col gap-4">
        <Heading as="h1" className="text-center">
          St. George HEMA School
        </Heading>
        {welcome.description && (
          <RichText
            data={welcome.description}
            className="[&_a]:text-gold-200 [&_a]:hover:text-gold-100 text-night/85 font-text text-body flex flex-col gap-4 [&_a]:transition-colors"
          />
        )}
      </div>
    </div>
  );
}
