import config from "@payload-config";
import { getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import type { Locale } from "@/i18n/routing";
import { formatTime } from "./dates";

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

export type OpeningHoursLine = { days: string; hours: string };

// Day indexes in week order, with runs of three or more consecutive days
// collapsed into a range: "Tue–Fri, Sun".
function dayList(idx: number[], short: (day: Day) => string): string {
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

// Opening hours for the footer, the way Google shows them: per day, from the
// first training's start to the last one's end, across all schedule cards.
// Days with the same hours share a line ("Tue–Fri 19:00–22:00"); days without
// training are left out, as in a timetable. Built from the same schedule as the home page, so
// the two cannot drift apart.
export async function getOpeningHours(
  locale: string,
): Promise<OpeningHoursLine[]> {
  const t = await getTranslations({ locale, namespace: "Footer" });
  const payload = await getPayload({ config });

  const { docs: groups } = await payload.find({
    collection: "schedule-groups",
    depth: 0,
    limit: 50,
    locale: locale as Locale,
  });

  // "HH:mm" strings compare correctly as text.
  const span = new Map<Day, { start: string; end: string }>();
  for (const group of groups) {
    for (const section of group.sections ?? []) {
      for (const row of section.rows ?? []) {
        const start = formatTime(row.startTime);
        const end = formatTime(row.endTime);
        const day = span.get(row.day);
        span.set(row.day, {
          start: day && day.start < start ? day.start : start,
          end: day && day.end > end ? day.end : end,
        });
      }
    }
  }
  if (span.size === 0) return [];

  const byHours = new Map<string, number[]>();
  WEEK.forEach((day, i) => {
    const s = span.get(day);
    if (!s) return;
    const hours = `${s.start}–${s.end}`;
    byHours.set(hours, [...(byHours.get(hours) ?? []), i]);
  });

  const short = (day: Day) => t(`days.${day}`);
  return [...byHours].map(([hours, idx]) => ({
    days: dayList(idx, short),
    hours,
  }));
}
