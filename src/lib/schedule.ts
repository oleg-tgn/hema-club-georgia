import type { ScheduleGroup } from "@/payload-types";
import { formatTime } from "./dates";

type Row = NonNullable<
  NonNullable<ScheduleGroup["sections"]>[number]["rows"]
>[number];

export type ScheduleLine = { time: string; days: string[] };

// Rows with the same time collapse into one line: "Вторник, четверг ··· 19:00–20:30".
// Day names after the first are lowercased, except in English.
export function groupByTime(
  rows: Row[],
  dayName: (day: Row["day"]) => string,
  locale: string,
): ScheduleLine[] {
  const lines: ScheduleLine[] = [];
  for (const row of rows) {
    const time = `${formatTime(row.startTime)}–${formatTime(row.endTime)}`;
    const name = dayName(row.day);
    const line = lines.find((l) => l.time === time);
    if (line) {
      line.days.push(locale === "en" ? name : name.toLocaleLowerCase(locale));
    } else {
      lines.push({ time, days: [name] });
    }
  }
  return lines;
}
