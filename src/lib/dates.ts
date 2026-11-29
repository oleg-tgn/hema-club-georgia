// Dates as the site writes them: "7 October 2026", "7 октября 2026",
// day first in every language. Dates are picked as whole days in Tbilisi,
// so they are read there too.

// Plain "en" is American ("October 7, 2026"); our readers are mostly
// European, so English dates are British.
function formatter(locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Tbilisi",
  });
}

// Russian adds "г." after the year; the year reads as one without it.
function tidy(text: string, locale: string): string {
  return locale === "ru" ? text.replace(/\s?г\./g, "") : text;
}

export function formatDate(date: string | Date, locale: string): string {
  return tidy(formatter(locale).format(new Date(date)), locale);
}

// "12–14 September 2025", "30 October – 1 November 2026".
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
