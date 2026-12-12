import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import { getOpeningHours } from "@/lib/openingHours";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  PhoneIcon,
} from "@phosphor-icons/react/dist/ssr";
import Container from "../ui/Container";

// An alias on the club domain (Cloudflare Email Routing forwards it), so the
// credit offers a way to get in touch without exposing a personal address.
const AUTHOR_EMAIL = "oleg@hemageorgia.com";

const COPYRIGHT_SINCE = 2026;

export default async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations("Footer");
  const payload = await getPayload({ config });

  const [contacts, hours] = await Promise.all([
    payload.findGlobal({ slug: "contacts", locale: locale as Locale }),
    getOpeningHours(locale),
  ]);

  const year = new Date().getFullYear();
  const years =
    year > COPYRIGHT_SINCE
      ? `${COPYRIGHT_SINCE}–${year}`
      : `${COPYRIGHT_SINCE}`;

  const links = [
    {
      url: contacts.instagram,
      label: contacts.instagramLabel || "Instagram",
      Icon: InstagramLogoIcon,
    },
    {
      url: contacts.facebook,
      label: contacts.facebookLabel || "Facebook",
      Icon: FacebookLogoIcon,
    },
  ].filter((link) => link.url);

  const linkClass = "hover:text-gold-200 transition-colors";
  const rowClass = "flex items-center gap-2 py-0.5 lg:py-0";
  const labelClass = "text-asphalt mb-2 text-xs tracking-wider uppercase";

  // Three rubrics, like a newspaper: each with a small label and flush left;
  // the outer two sit at the edges of the page.
  return (
    <footer className="text-night flex w-full flex-col gap-8 pb-8 text-sm leading-6">
      <div aria-hidden className="border-night/15 border-t" />

      <Container>
        <div className="mx-auto flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between lg:gap-12">
          {hours.length > 0 && (
            <section className="hidden flex-col md:flex">
              <h2 className={labelClass}>{t("labels.hours")}</h2>
              <ul className="flex w-fit flex-col gap-1 lg:gap-0">
                {hours.map((line) => (
                  <li
                    key={line.days}
                    className="flex items-baseline justify-between gap-6"
                  >
                    <span>{line.days}</span>
                    <span className="whitespace-nowrap tabular-nums">
                      {line.hours}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="flex flex-col">
            <h2 className={labelClass}>{t("labels.address")}</h2>
            {contacts.googleMapLink ? (
              <a
                href={contacts.googleMapLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClass} self-start`}
              >
                {contacts.addressLine}
              </a>
            ) : (
              <span>{contacts.addressLine}</span>
            )}
          </section>

          <section className="flex flex-col">
            <h2 className={labelClass}>{t("labels.contacts")}</h2>
            <ul className="-my-0.5 flex flex-col whitespace-nowrap lg:my-0 lg:gap-1.5">
              {contacts.phone && (
                <li>
                  <a
                    href={`tel:${contacts.phone.replace(/[^\d+]/g, "")}`}
                    className={`${linkClass} ${rowClass} tabular-nums`}
                  >
                    <PhoneIcon size={20} className="text-night shrink-0" />
                    <span>{contacts.phone}</span>
                  </a>
                </li>
              )}
              {links.map(({ url, label, Icon }) => (
                <li key={url}>
                  <a
                    href={url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} ${rowClass}`}
                  >
                    <Icon size={20} className="text-night shrink-0" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="text-asphalt mx-auto mt-8 flex flex-col gap-1 text-xs sm:flex-row sm:justify-between sm:gap-6 lg:max-w-none">
          <span>© {years} St. George HEMA School</span>
          <span>
            {t.rich("credit", {
              name: (chunks) => (
                <a
                  href={`mailto:${AUTHOR_EMAIL}`}
                  title={AUTHOR_EMAIL}
                  className="hover-underline hover:text-night focus-visible:text-night"
                >
                  {chunks}
                </a>
              ),
            })}
          </span>
        </div>
      </Container>
    </footer>
  );
}
