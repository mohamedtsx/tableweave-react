import { calendarDay } from "./filters/dates.js";

type DateOnly = string | null | undefined;

let lastFormatter: { locale: string; formatter: Intl.DateTimeFormat } | undefined;

function formatterFor(locale: string) {
  if (lastFormatter?.locale === locale) return lastFormatter.formatter;
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", calendar: "gregory", timeZone: "UTC" });
  lastFormatter = { locale, formatter };
  return formatter;
}

/** Formats an ISO calendar day without a timezone shift. */
export function formatDate(value: DateOnly, locale: string): string | undefined {
  const day = calendarDay(value);
  return day ? formatterFor(locale).format(day.toDate("UTC")) : undefined;
}

/** Formats an ordered range of ISO calendar days without a timezone shift. */
export function formatDateRange(start: DateOnly, end: DateOnly, locale: string): string | undefined {
  const first = calendarDay(start);
  const last = calendarDay(end);
  if (!first || !last) return undefined;
  const order = first.compare(last);
  if (order > 0) return undefined;
  const formatter = formatterFor(locale);
  const from = first.toDate("UTC");
  return order === 0 ? formatter.format(from) : formatter.formatRange(from, last.toDate("UTC"));
}
