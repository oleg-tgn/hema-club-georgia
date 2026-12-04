import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import type { ScheduleGroup } from "@/payload-types";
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

const WEEK = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

type Day = (typeof WEEK)[number];

// Training days of one schedule card, in week order, with runs of three or
// more consecutive days collapsed into a range: "Tue–Fri, Sun".
function trainingDays(
  group: ScheduleGroup,
  short: (day: Day) => string,
): string {
  const used = new Set(
    (group.sections ?? []).flatMap((s) => (s.rows ?? []).map((r) => r.day)),
  );
  const idx = WEEK.flatMap((day, i) => (used.has(day) ? [i] : []));

  const parts: string[] = [];
  for (let i = 0; i < idx.length;) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++;
    if (j - i >= 2) {
      parts.push(`${short(WEEK[idx[i]])}–${short(WEEK[idx[j]])}`);
    } else {
      for (let k = i; k <= j; k++) parts.push(short(WEEK[idx[k]]));
    }
    i = j + 1;
  }
  return parts.join(", ");
}

export default async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations("Footer");
  const payload = await getPayload({ config });

  const [contacts, { docs: groups }] = await Promise.all([
    payload.findGlobal({ slug: "contacts", locale: locale as Locale }),
    payload.find({
      collection: "schedule-groups",
      depth: 1,
      limit: 50,
      sort: ["order", "createdAt"],
      locale: locale as Locale,
    }),
  ]);

  const trainings = groups
    .map((group) => ({
      id: group.id,
      name:
        group.weapon && typeof group.weapon === "object"
          ? group.weapon.name
          : group.title,
      days: trainingDays(group, (day) => t(`days.${day}`)),
    }))
    .filter((training) => training.name && training.days);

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
  const rowClass = "flex items-center gap-2 py-1.5 lg:py-0";

  return (
    <footer className="text-night mt-10 flex w-full flex-col gap-8 pb-8 text-[15px] leading-6 sm:mt-15 md:mt-20">
      <div aria-hidden className="bg-night/15 h-px" />

      <Container>
        <div className="mx-auto flex max-w-160 flex-col gap-6 lg:grid lg:max-w-none lg:grid-cols-3 lg:items-start">
          <div className="flex flex-col lg:order-2 lg:items-center lg:text-center">
            <span className="font-medium">St. George HEMA School</span>
            {contacts.googleMapLink ? (
              <a
                href={contacts.googleMapLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClass} self-start lg:self-center`}
              >
                {contacts.addressLine}
              </a>
            ) : (
              <span>{contacts.addressLine}</span>
            )}
          </div>

          <ul className="-my-1.5 flex flex-col whitespace-nowrap lg:order-3 lg:my-0 lg:gap-1.5 lg:justify-self-end">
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

          {trainings.length > 0 && (
            <ul className="flex flex-col self-start lg:order-1 lg:justify-self-start">
              {trainings.map(({ id, name, days }) => (
                <li
                  key={id}
                  className="flex items-baseline justify-between gap-6"
                >
                  <span>{name}</span>
                  <span className="whitespace-nowrap">{days}</span>
                </li>
              ))}
            </ul>
          )}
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
