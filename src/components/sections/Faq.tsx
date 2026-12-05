import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Locale } from "@/i18n/routing";
import Heading from "../ui/Heading";
import Tailpiece from "../ui/Tailpiece";

export default async function Faq() {
  const locale = await getLocale();
  const t = await getTranslations("Faq");
  const payload = await getPayload({ config });

  const faq = await payload.findGlobal({
    slug: "faq-section",
    locale: locale as Locale,
  });

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col items-center gap-6">
      <Heading as="h1" className="mb-2 text-center md:mb-4">
        {t("title")}
      </Heading>
      <dl className="faq-list font-text text-body w-full">
        {(faq.items ?? []).map((item, i) => (
          <div key={item.id ?? i}>
            <dt className="text-night font-medium">{item.question}</dt>
            <dd className="mt-2">
              <RichText
                data={item.answer}
                className="[&_a]:text-gold-200 [&_a]:hover:text-gold-100 text-night/85 flex flex-col gap-2 [&_a]:transition-colors"
              />
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-6">
        <Tailpiece />
      </div>
    </div>
  );
}
