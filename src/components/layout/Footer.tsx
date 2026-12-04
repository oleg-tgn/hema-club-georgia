import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import { getScheduleSummary } from "@/lib/scheduleSummary";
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

  const [contacts, schedule] = await Promise.all([
    payload.findGlobal({ slug: "contacts", locale: locale as Locale }),
    getScheduleSummary(locale),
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
    <footer className="text-night mt-10 flex w-full flex-col gap-8 pb-8 text-[15px] leading-6 sm:mt-15 md:mt-20">
      <div aria-hidden className="bg-night/15 h-px" />

      <Container>
        <div className="mx-auto flex max-w-160 flex-col gap-8 lg:max-w-none lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          {schedule.length > 0 && (
            <section className="flex flex-col">
              <h2 className={labelClass}>{t("labels.schedule")}</h2>
              <ul className="flex w-fit min-w-56 flex-col gap-1 lg:min-w-0 lg:gap-0">
                {schedule.map(({ id, name, days }) => (
                  <li
                    key={id}
                    className="flex items-baseline justify-between gap-6"
                  >
                    <span>{name}</span>
                    <span className="whitespace-nowrap">{days}</span>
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

        <div className="text-asphalt mx-auto mt-8 flex max-w-160 flex-col gap-1 text-xs sm:flex-row sm:justify-between sm:gap-6 lg:max-w-none">
          <span>© {years} St. George HEMA School</span>
          <span>
            {t.rich("credit", {
              name: (chunks) => (
                <a
                  href={`mailto:${AUTHOR_EMAIL}`}
                  title={AUTHOR_EMAIL}
                  className={linkClass}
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
