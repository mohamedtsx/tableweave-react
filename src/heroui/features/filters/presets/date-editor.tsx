import { Button } from "@heroui/react";
import { useState } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { dateOperand } from "@/table/filters/operators.js";
import { formatDate, formatDateRange } from "@/table/format-date.js";
import { DateInput } from "../date-input.js";
import type { DatePresetDefinition, PresetValueProps } from "./types.js";

export type DatePresetProps = PresetValueProps & { preset: DatePresetDefinition; showLabel: boolean };

export function DateEditor({ preset, range = false, showLabel, value, setValue }: DatePresetProps & { range?: boolean }) {
  const { inputLocale, messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  const summary = typeof value === "string" ? formatDate(value, inputLocale)
    : Array.isArray(value) && typeof value[0] === "string" && typeof value[1] === "string"
      ? formatDateRange(value[0], value[1], inputLocale) : undefined;
  return (
    <DateInput range={range} trigger={{ label: preset.label, summary, showLabel }}
      value={value} min={preset.min} max={preset.max} isOpen={open} onOpenChange={setOpen}
      onChange={(next) => {
        const valid = dateOperand(next, range, preset.min, preset.max);
        if (next === undefined || valid !== undefined) setValue(valid);
      }}
      calendarActions={value !== undefined && (
        <Button size="sm" variant="secondary" fullWidth onPress={() => {
          if (setValue(undefined)) setOpen(false);
        }}>{filters.clearPreset(preset.label)}</Button>
      )} />
  );
}
