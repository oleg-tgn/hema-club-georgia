import config from "@payload-config";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import HomeTextSection from "../ui/HomeTextSection";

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
    <div className="flex w-full flex-col items-center gap-8 lg:gap-12">
      <HomeTextSection
        title={join.title}
        headingAs="h2"
        description={join.description}
      />

      <div className="aspect-video w-full max-w-160 overflow-hidden rounded-2xl">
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
