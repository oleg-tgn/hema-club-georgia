import config from "@payload-config";
import { getLocale, getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import { groupByTime } from "@/lib/schedule";
import type { ScheduleGroup } from "@/payload-types";
import Heading from "../ui/Heading";
import WeaponIcon from "../icons/WeaponIcon";

type TFunc = Awaited<ReturnType<typeof getTranslations>>;

function ScheduleCard({
  doc,
  t,
  locale,
}: {
  doc: ScheduleGroup;
  t: TFunc;
  locale: string;
}) {
  const weapon =
    doc.weapon && typeof doc.weapon === "object" ? doc.weapon : null;
  const sections = doc.sections ?? [];

  return (
    <div>
      <div className="flex h-10 items-center justify-between gap-3">
        <Heading as="h3" className="shrink-0 whitespace-nowrap">
          {weapon?.name ?? doc.title}
        </Heading>
        {weapon && (
          <WeaponIcon
            slug={weapon.slug}
            className="h-7 w-auto min-w-0 sm:h-10"
          />
        )}
      </div>
      <div className="flex flex-col gap-3">
        {sections.map((section, i) => (
          <div key={section.id ?? i}>
            <p className="text-night/70 italic">
              {section.label || t("levels.all")}
            </p>
            {groupByTime(
              section.rows ?? [],
              (day) => t(`days.${day}`),
              locale,
            ).map((line) => (
              <div key={line.time} className="flex items-baseline gap-2">
                <span>{line.days.join(", ")}</span>
                <span
                  aria-hidden
                  className="border-night/30 mb-1.5 min-w-4 flex-1 border-b border-dotted"
                />
                <span className="whitespace-nowrap tabular-nums">
                  {line.time}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function Schedule() {
  const locale = await getLocale();
  const t = await getTranslations("Schedule");
  const payload = await getPayload({ config });

  const { docs: groups } = await payload.find({
    collection: "schedule-groups",
    depth: 1,
    limit: 50,
    sort: ["order", "createdAt"],
    locale: locale as Locale,
  });

  return (
    <div className="max-w-column relative mx-auto flex w-full flex-col items-center gap-4 xl:gap-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden select-none sm:block"
      >
        <span className="frieze absolute -inset-y-4 left-0" />
        <span className="frieze absolute -inset-y-4 right-0 -scale-x-100" />
      </div>
      <Heading as="h2" className="relative text-center">
        {t("title")}
      </Heading>
      <div className="text-night/85 font-text text-body relative flex w-full flex-col gap-6 sm:max-w-100 lg:max-w-none lg:px-4">
        {groups.map((doc) => (
          <ScheduleCard key={doc.id} doc={doc} t={t} locale={locale} />
        ))}
      </div>
    </div>
  );
}
