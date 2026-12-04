import config from "@payload-config";
import { getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import type { ScheduleGroup } from "@/payload-types";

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

export type ScheduleSummaryLine = { id: string; name: string; days: string };

// Days of one schedule card, in week order, with runs of three or more
// consecutive days collapsed into a range: "Tue–Fri, Sun".
function cardDays(group: ScheduleGroup, short: (day: Day) => string): string {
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

// Short schedule for the footer, one line per schedule card: "Longsword ·
// Tue–Fri". Built from the same schedule as the home page, so the two cannot
// drift apart.
export async function getScheduleSummary(
  locale: string,
): Promise<ScheduleSummaryLine[]> {
  const t = await getTranslations({ locale, namespace: "Footer" });
  const payload = await getPayload({ config });

  const { docs: groups } = await payload.find({
    collection: "schedule-groups",
    depth: 1,
    limit: 50,
    sort: ["order", "createdAt"],
    locale: locale as Locale,
  });

  return groups
    .map((group) => ({
      id: group.id,
      name:
        (group.weapon && typeof group.weapon === "object"
          ? group.weapon.name
          : group.title) ?? "",
      days: cardDays(group, (day) => t(`days.${day}`)),
    }))
    .filter((line) => line.name && line.days);
}
