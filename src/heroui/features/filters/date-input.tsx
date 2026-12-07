import { Calendar, DateField, DatePicker, DateRangePicker, RangeCalendar } from "@heroui/react";
import { I18nProvider } from "react-aria-components";
import { calendarDay } from "../../../table/filters/dates.js";
import type { FilterValue } from "../../../table/filters/types.js";
import type { Messages } from "../../locales/messages.js";
import { useMessages } from "../../locales/use-messages.js";

type DateInputProps = {
  range: boolean;
  value: FilterValue | undefined;
  onChange: (value: FilterValue | undefined) => void;
  min?: string;
  max?: string;
};

export function displayDateValue(value: FilterValue | undefined, locale: string) {
  // Keep the reviewed English summary; localize Arabic summaries separately
  // from the ISO calendar days used in the query.
  if (!locale.startsWith("ar-")) return Array.isArray(value) ? value.join(", ") : String(value);
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const format = (part: FilterValue | undefined) => {
    const day = calendarDay(part);
    return day ? formatter.format(day.toDate("UTC")) : String(part);
  };
  return Array.isArray(value) ? value.map(format).join(" – ") : format(value);
}

export function DateInput(props: DateInputProps) {
  const { inputLocale, messages: { date } } = useMessages();
  return <I18nProvider locale={inputLocale}><Editor {...props} copy={date} /></I18nProvider>;
}

function Editor({ range, value, onChange, min, max, copy }: DateInputProps & { copy: Messages["date"] }) {
  const start = Array.isArray(value) ? calendarDay(value[0]) : undefined;
  const end = Array.isArray(value) ? calendarDay(value[1]) : undefined;
  const limits = { minValue: calendarDay(min), maxValue: calendarDay(max) };
  if (range) return (
    <DateRangePicker aria-label={copy.range} {...limits} value={start && end ? { start, end } : null}
      onChange={(next) => onChange(next ? [next.start.toString(), next.end.toString()] : undefined)}>
      <DateField.Group fullWidth variant="secondary">
        <DateField.InputContainer>
          <DateField.Input slot="start">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          <DateRangePicker.RangeSeparator />
          <DateField.Input slot="end">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        </DateField.InputContainer>
        <DateField.Suffix><DateRangePicker.Trigger aria-label={copy.openRange}><DateRangePicker.TriggerIndicator /></DateRangePicker.Trigger></DateField.Suffix>
      </DateField.Group>
      <DateRangePicker.Popover>
        <RangeCalendar aria-label={copy.chooseRange}>
          <RangeCalendar.Header><RangeCalendar.NavButton slot="previous" aria-label={copy.previous} /><RangeCalendar.Heading /><RangeCalendar.NavButton slot="next" aria-label={copy.next} /></RangeCalendar.Header>
          <RangeCalendar.Grid><RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
            <RangeCalendar.GridBody>{(day) => <RangeCalendar.Cell date={day} />}</RangeCalendar.GridBody></RangeCalendar.Grid>
        </RangeCalendar>
      </DateRangePicker.Popover>
    </DateRangePicker>
  );
  return (
    <DatePicker aria-label={copy.value} {...limits} value={calendarDay(value) ?? null} onChange={(next) => onChange(next?.toString())}>
      <DateField.Group fullWidth variant="secondary">
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Suffix><DatePicker.Trigger aria-label={copy.open}><DatePicker.TriggerIndicator /></DatePicker.Trigger></DateField.Suffix>
      </DateField.Group>
      <DatePicker.Popover>
        <Calendar aria-label={copy.choose}>
        <Calendar.Header><Calendar.NavButton slot="previous" aria-label={copy.previous} /><Calendar.Heading /><Calendar.NavButton slot="next" aria-label={copy.next} /></Calendar.Header>
          <Calendar.Grid><Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
            <Calendar.GridBody>{(day) => <Calendar.Cell date={day} />}</Calendar.GridBody></Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}
