import config from "@payload-config";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";

// The welcome text under the masthead. Opens with a drop cap, like the first
// article on a newspaper's front page.
export default async function Welcome() {
  const locale = await getLocale();
  const payload = await getPayload({ config });

  const welcome = await payload.findGlobal({
    slug: "welcome-section",
    locale: locale as Locale,
  });

  if (!welcome.description) return null;

  return <RichText data={welcome.description} className="rich-text drop-cap" />;
}
