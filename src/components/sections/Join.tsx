import config from "@payload-config";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import Heading from "../ui/Heading";

// `googleMapEmbed` is the src of Google's "Share → Embed a map" iframe (the URL
// only, not the tag). The interface language is the `!1s<lang>!2s<region>` part
// of the `!3m2`/`!5m2` blocks; swap it for the page locale.
function mapEmbedSrc(src: string, locale: string) {
  return src.replace(/!1s[a-z]{2}!2s/g, `!1s${locale}!2s`);
}

export default async function Join() {
  const locale = await getLocale();
  const payload = await getPayload({ config });

  const join = await payload.findGlobal({
    slug: "join",
    locale: locale as Locale,
  });

  return (
    // Text keeps to the column; the map takes the whole width, like the video.
    <div className="text-night flex flex-col gap-10">
      <div className="max-w-column mx-auto flex w-full flex-col gap-4">
        <Heading as="h2" className="text-center">
          {join.title}
        </Heading>
        {join.description && (
          <RichText data={join.description} className="rich-text" />
        )}
      </div>
      <div className="relative aspect-video overflow-hidden rounded-2xl lg:aspect-[3/2]">
        <iframe
          title={join.title}
          src={mapEmbedSrc(join.googleMapEmbed, locale)}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="block h-full w-full border-0 mix-blend-multiply contrast-90 grayscale sepia-[.1]"
        />
      </div>
    </div>
  );
}
