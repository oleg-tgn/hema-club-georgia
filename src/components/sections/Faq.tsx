import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import TypesetRichText from "../ui/TypesetRichText";
import type { Locale } from "@/i18n/routing";
import { typography } from "@/lib/typography";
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
    <div className="max-w-column mx-auto flex w-full flex-col items-center gap-6">
      <Heading as="h1" className="mb-2 text-center md:mb-4">
        {t("title")}
      </Heading>
      <dl className="faq-list font-text text-body w-full">
        {(faq.items ?? []).map((item, i) => (
          <div key={item.id ?? i}>
            <dt className="text-night font-medium">
              {typography(item.question, locale)}
            </dt>
            <dd className="mt-2">
              <TypesetRichText data={item.answer} className="rich-text" />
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
