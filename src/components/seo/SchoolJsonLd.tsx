import config from "@payload-config";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

// What the school is, in the vocabulary search engines read (schema.org):
// a sports school in Tbilisi with an address, a phone and social profiles.
// Google uses it to tie the site to the club in search and on the map.
// Contacts come from the same Payload global as the footer.
export default async function SchoolJsonLd({
  locale,
  description,
}: {
  locale: string;
  description: string;
}) {
  const payload = await getPayload({ config });
  const contacts = await payload.findGlobal({
    slug: "contacts",
    locale: locale as Locale,
  });

  const data = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    name: SITE_NAME,
    alternateName: "St. George HEMA School",
    description,
    url: `${SITE_URL}/${locale}`,
    logo: `${SITE_URL}/apple-icon.png`,
    image: `${SITE_URL}/apple-icon.png`,
    sport: "Historical European Martial Arts",
    address: {
      "@type": "PostalAddress",
      streetAddress: contacts.addressLine || undefined,
      addressLocality: "Tbilisi",
      addressCountry: "GE",
    },
    telephone: contacts.phone || undefined,
    sameAs: [contacts.instagram, contacts.facebook].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      // "<" escaped so text from the CMS can't close the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
