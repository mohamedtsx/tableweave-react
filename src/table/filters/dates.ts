import { fromDate, parseAbsolute, parseDate, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";

export type DateWindow = readonly [CalendarDate, CalendarDate];
export type RelativeDateOption = { id: string; label: string; range: (today: CalendarDate) => DateWindow };
export type DateContext = { timeZone: string; now: () => Date; relative: readonly RelativeDateOption[]; day?: CalendarDate };

export function calendarDay(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  try { const day = parseDate(value); return day.toString() === value ? day : undefined; }
  catch { return undefined; }
}

function instant(value: unknown) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    try { return parseAbsolute(value, "UTC").toDate().getTime(); } catch { /* Invalid instant. */ }
  }
  return NaN;
}

export function dayValue(value: unknown, kind: "date" | "date-time") {
  return kind === "date" ? calendarDay(value)?.toDate("UTC").getTime() ?? NaN : instant(value);
}

export function bounds(window: DateWindow, kind: "date" | "date-time", timeZone: string) {
  const zone = kind === "date" ? "UTC" : timeZone;
  return [window[0].toDate(zone).getTime(), window[1].add({ days: 1 }).toDate(zone).getTime()] as const;
}

export function today(now: Date, timeZone: string) {
  return parseDate(fromDate(now, timeZone).toString().slice(0, 10));
}

export const relativeDates: readonly RelativeDateOption[] = [
  { id: "today", label: "Today", range: (day) => [day, day] },
  { id: "yesterday", label: "Yesterday", range: (day) => { const last = day.subtract({ days: 1 }); return [last, last]; } },
  { id: "tomorrow", label: "Tomorrow", range: (day) => { const next = day.add({ days: 1 }); return [next, next]; } },
  { id: "this-week", label: "This week", range: (day) => [startOfWeek(day, "en-US"), endOfWeek(day, "en-US")] },
  { id: "last-week", label: "Last week", range: (day) => { const last = day.subtract({ weeks: 1 }); return [startOfWeek(last, "en-US"), endOfWeek(last, "en-US")]; } },
  { id: "this-month", label: "This month", range: (day) => [startOfMonth(day), endOfMonth(day)] },
  { id: "last-month", label: "Last month", range: (day) => { const last = day.subtract({ months: 1 }); return [startOfMonth(last), endOfMonth(last)]; } },
  { id: "this-year", label: "This year", range: (day) => [startOfYear(day), endOfYear(day)] },
  { id: "last-7-days", label: "Last 7 days", range: (day) => [day.subtract({ days: 6 }), day] },
];
