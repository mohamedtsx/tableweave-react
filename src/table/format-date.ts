import { calendarDay } from "./filters/dates.js";

type DateText = string | null | undefined;
type TimestampFormat = { locale: string; timeZone: string };

let lastFormatter: { locale: string; formatter: Intl.DateTimeFormat } | undefined;
let lastTimestampFormatter: (TimestampFormat & { formatter: Intl.DateTimeFormat }) | undefined;

const timestampPattern = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

function formatterFor(locale: string) {
  if (lastFormatter?.locale === locale) return lastFormatter.formatter;
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", calendar: "gregory", timeZone: "UTC" });
  lastFormatter = { locale, formatter };
  return formatter;
}

/** Formats an ISO calendar day without a timezone shift. */
export function formatDate(value: DateText, locale: string): string | undefined {
  const day = calendarDay(value);
  return day ? formatterFor(locale).format(day.toDate("UTC")) : undefined;
}

/** Formats an ordered range of ISO calendar days without a timezone shift. */
export function formatDateRange(start: DateText, end: DateText, locale: string): string | undefined {
  const first = calendarDay(start);
  const last = calendarDay(end);
  if (!first || !last) return undefined;
  const order = first.compare(last);
  if (order > 0) return undefined;
  const formatter = formatterFor(locale);
  const from = first.toDate("UTC");
  return order === 0 ? formatter.format(from) : formatter.formatRange(from, last.toDate("UTC"));
}

/** Formats an ISO timestamp with an explicit offset in the app's display timezone. */
export function formatTimestamp(value: DateText, { locale, timeZone }: TimestampFormat): string | undefined {
  if (typeof value !== "string" || !locale || !timeZone) return undefined;
  const match = timestampPattern.exec(value);
  if (!match || !calendarDay(match[1])) return undefined;
  const instant = Date.parse(value);
  if (!Number.isFinite(instant)) return undefined;

  if (lastTimestampFormatter?.locale === locale && lastTimestampFormatter.timeZone === timeZone) {
    return lastTimestampFormatter.formatter.format(instant);
  }
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", calendar: "gregory", timeZone });
  lastTimestampFormatter = { locale, timeZone, formatter };
  return formatter.format(instant);
}
