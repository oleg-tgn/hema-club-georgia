// "7 October 2026" / "7 октября 2026", in Tbilisi time (dates are picked
// as whole days there). English uses en-GB for day-first order.
function formatter(locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Tbilisi",
  });
}

// Drop the "г." Russian adds after the year.
function tidy(text: string, locale: string): string {
  return locale === "ru" ? text.replace(/\s?г\./g, "") : text;
}

export function formatDate(date: string | Date, locale: string): string {
  return tidy(formatter(locale).format(new Date(date)), locale);
}

export function formatDateRange(
  start: string | Date,
  end: string | Date,
  locale: string,
): string {
  return tidy(
    formatter(locale).formatRange(new Date(start), new Date(end)),
    locale,
  );
}
