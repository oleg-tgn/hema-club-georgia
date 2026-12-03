import config from "@payload-config";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Locale } from "@/i18n/routing";
import Heading from "../ui/Heading";
import Tailpiece from "../ui/Tailpiece";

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
    <div className="text-night @container flex w-full flex-col items-center gap-8 lg:gap-12 xl:flex-row 2xl:gap-16">
      <iframe
        title={join.title}
        src={mapEmbedSrc(join.googleMapEmbed, locale)}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="xl:side-media order-last aspect-video w-full max-w-160 rounded-2xl border-0 mix-blend-multiply contrast-90 grayscale sepia-[.1] xl:order-first"
      />

      <div className="flex w-full max-w-160 flex-col gap-4 xl:gap-6">
        <Heading as="h2" className="text-center xl:text-left">
          {join.title}
        </Heading>
        <RichText
          data={join.description}
          className="[&_a]:text-gold-200 [&_a]:hover:text-gold-100 text-night/85 font-text text-body flex max-w-160 flex-col gap-4 [&_a]:transition-colors"
        />
        <Tailpiece />
      </div>
    </div>
  );
}
