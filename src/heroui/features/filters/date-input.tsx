import { Calendar, DateField, DatePicker, DateRangePicker, RangeCalendar, Spinner } from "@heroui/react";
import { useContext, useLayoutEffect, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { DateFieldStateContext, I18nProvider } from "react-aria-components";
import { calendarDay } from "@/table/filters/dates.js";
import type { FilterValue } from "@/table/filters/types.js";
import { useMessages } from "@/locales/use-messages.js";
import { latinDigits } from "./digits.js";

type SetDraft = Dispatch<SetStateAction<FilterValue | undefined>>;
type DateInputProps = {
  range: boolean;
  value: FilterValue | undefined;
  min?: string;
  max?: string;
  placeholder?: string;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  calendarActions?: ReactNode;
} & ({
  trigger: { label: string; summary?: string; showLabel?: boolean; pending?: boolean };
  onChange: (value: FilterValue | undefined) => void;
} | { trigger?: undefined; onChange: SetDraft });

export function displayDateValue(value: FilterValue | undefined, locale: string) {
  // Keep the reviewed English summary; localize Arabic summaries separately
  // from the ISO calendar days used in the query.
  if (!locale.startsWith("ar-")) return Array.isArray(value) ? value.join(", ") : String(value);
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const start = calendarDay(Array.isArray(value) ? value[0] : value);
  const end = Array.isArray(value) ? calendarDay(value[1]) : undefined;
  if (!start) return String(value);
  return end ? formatter.formatRange(start.toDate("UTC"), end.toDate("UTC")) : formatter.format(start.toDate("UTC"));
}

function SummaryTrigger({ range, label, summary, showLabel, pending }: NonNullable<DateInputProps["trigger"]> & { range: boolean }) {
  const { Trigger, TriggerIndicator } = range ? DateRangePicker : DatePicker;
  return (
    <DateField.Group variant="secondary" className="tw-date-preset-field">
      <Trigger className="tw-date-preset-trigger" aria-label={summary ? `${label}: ${summary}` : label}
        render={(props) => <button {...props} aria-labelledby={undefined} data-slot="date-preset-trigger" />}>
        <span className="tw-preset-summary" data-placeholder={summary === undefined || undefined}>
          {summary && showLabel && <><bdi>{label}</bdi>{": "}</>}
          <bdi>{summary ?? label}</bdi>
        </span>
        <TriggerIndicator>{pending ? <Spinner size="sm" aria-hidden="true" /> : undefined}</TriggerIndicator>
      </Trigger>
    </DateField.Group>
  );
}

type DraftFieldProps = { slot?: "start" | "end"; setDraft: SetDraft };

// React Aria keeps the previous date while a segment is empty or invalid.
// Read the displayed segments once per field, including edits that restore
// the same date and therefore don't fire the picker's onChange.
function DraftField({ slot, setDraft }: DraftFieldProps) {
  const field = useContext(DateFieldStateContext)!;
  const complete = field.segments.every(({ type, value, isPlaceholder }) => {
    if (type === "day" || type === "month" || type === "year") return !isPlaceholder && value === field.value?.[type];
    return true;
  });
  const day = complete ? field.value?.toString() : undefined;
  useLayoutEffect(() => {
    if (!slot) return setDraft(day);
    setDraft((previous) => {
      const [start, end] = Array.isArray(previous) ? previous : [null, null];
      if ((slot === "start" ? start : end) === (day ?? null)) return previous;
      return slot === "start" ? [day ?? null, end] : [start, day ?? null];
    });
  }, [slot, setDraft, day]);
  return null;
}

function DateSegments(props: DraftFieldProps) {
  return <DateField.Input slot={props.slot}>{(segment) => <>
    {segment.type === "year" && <DraftField {...props} />}
    <DateField.Segment segment={segment} />
  </>}</DateField.Input>;
}

// React Aria reads native beforeinput on each editable segment. Forward the
// normalized digits there so it owns multi-key entry and automatic focus.
function normalizeDateDigits(group: HTMLDivElement | null) {
  if (!group) return;
  function insert(event: InputEvent) {
    if (!event.cancelable || event.defaultPrevented || event.isComposing || !event.target) return;
    const text = event.data ?? event.dataTransfer?.getData("text/plain");
    if (!text) return;
    const data = latinDigits(text);
    if (data === event.data || !/^\d+$/.test(data)) return;
    event.preventDefault();
    event.stopPropagation();
    event.target.dispatchEvent(new InputEvent("beforeinput", {
      inputType: "insertText", data, bubbles: true, cancelable: true,
    }));
  }
  group.addEventListener("beforeinput", insert, true);
  return () => group.removeEventListener("beforeinput", insert, true);
}

export function DateInput({ range, value, onChange, min, max, placeholder, trigger, isOpen, onOpenChange, calendarActions }: DateInputProps) {
  const { inputLocale, messages: { date: copy } } = useMessages();
  const arabic = inputLocale.startsWith("ar-");
  const weekdayStyle = arabic ? "narrow" : "short";
  const groupRef = arabic ? normalizeDateDigits : undefined;
  const start = Array.isArray(value) ? calendarDay(value[0]) : undefined;
  const end = Array.isArray(value) ? calendarDay(value[1]) : undefined;
  const pickerProps = {
    minValue: calendarDay(min), maxValue: calendarDay(max), isOpen, onOpenChange,
    placeholderValue: calendarDay(placeholder),
    "aria-label": trigger?.label ?? (range ? copy.range : copy.value),
  };
  // Presets follow the accepted query. For rules, let the picker own its
  // unfinished segments, even when the other end of a range changes.
  const rangeValue = start && end ? { start, end } : null;
  const dayValue = calendarDay(value) ?? null;
  return <I18nProvider locale={inputLocale}>{range ? (
    <DateRangePicker {...pickerProps} {...(trigger ? { value: rangeValue } : { defaultValue: rangeValue })}
      onChange={trigger ? (next) => onChange(next ? [next.start.toString(), next.end.toString()] : undefined) : undefined}>
      {trigger ? <SummaryTrigger {...trigger} range /> : <DateField.Group ref={groupRef} fullWidth variant="secondary">
        <DateField.InputContainer>
          <DateSegments slot="start" setDraft={onChange} />
          <DateRangePicker.RangeSeparator />
          <DateSegments slot="end" setDraft={onChange} />
        </DateField.InputContainer>
        <DateField.Suffix><DateRangePicker.Trigger aria-label={copy.openRange}><DateRangePicker.TriggerIndicator /></DateRangePicker.Trigger></DateField.Suffix>
      </DateField.Group>}
      <DateRangePicker.Popover>
        <RangeCalendar aria-label={copy.chooseRange}>
          <RangeCalendar.Header className="tw-calendar-header">
            <RangeCalendar.Heading />
            <RangeCalendar.NavButton slot="previous" aria-label={copy.previous} />
            <RangeCalendar.NavButton slot="next" aria-label={copy.next} />
          </RangeCalendar.Header>
          <RangeCalendar.Grid weekdayStyle={weekdayStyle}><RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
            <RangeCalendar.GridBody>{(day) => <RangeCalendar.Cell date={day} />}</RangeCalendar.GridBody></RangeCalendar.Grid>
        </RangeCalendar>
        {calendarActions}
      </DateRangePicker.Popover>
    </DateRangePicker>
  ) : (
    <DatePicker {...pickerProps} {...(trigger ? { value: dayValue } : { defaultValue: dayValue })}
      onChange={trigger ? (next) => onChange(next?.toString()) : undefined}>
      {trigger ? <SummaryTrigger {...trigger} range={false} /> : <DateField.Group ref={groupRef} fullWidth variant="secondary">
        <DateSegments setDraft={onChange} />
        <DateField.Suffix><DatePicker.Trigger aria-label={copy.open}><DatePicker.TriggerIndicator /></DatePicker.Trigger></DateField.Suffix>
      </DateField.Group>}
      <DatePicker.Popover>
        <Calendar aria-label={copy.choose}>
          <Calendar.Header className="tw-calendar-header">
            <Calendar.Heading />
            <Calendar.NavButton slot="previous" aria-label={copy.previous} />
            <Calendar.NavButton slot="next" aria-label={copy.next} />
          </Calendar.Header>
          <Calendar.Grid weekdayStyle={weekdayStyle}><Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
            <Calendar.GridBody>{(day) => <Calendar.Cell date={day} />}</Calendar.GridBody></Calendar.Grid>
        </Calendar>
        {calendarActions}
      </DatePicker.Popover>
    </DatePicker>
  )}</I18nProvider>;
}
