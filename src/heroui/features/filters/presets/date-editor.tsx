import { useState } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { dateOperand } from "@/table/filters/operators.js";
import { formatDate, formatDateRange } from "@/table/format-date.js";
import { Button } from "@/ui/button.js";
import { DateInput, displayDateValue } from "../date-input.js";
import type { DatePresetDefinition, PresetValueProps } from "./types.js";

export type DatePresetProps = PresetValueProps & { preset: DatePresetDefinition; showLabel: boolean };

export function DateEditor({ preset, range = false, showLabel, value, setValue, pending }: DatePresetProps & { range?: boolean }) {
  const { inputLocale, messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  const summary = typeof value === "string" ? formatDate(value, inputLocale)
    : !Array.isArray(value) ? undefined
    : inputLocale.startsWith("ar-") ? displayDateValue(value, inputLocale)
    : formatDateRange(value[0], value[1], inputLocale);
  const shortcuts = preset.shortcuts?.flatMap(({ id, label, value }) => {
    const valid = dateOperand(value, range, preset.min, preset.max);
    return valid === undefined ? [] : [{ id, label, value: valid }];
  }) ?? [];
  const first = shortcuts[0]?.value;
  return (
    <DateInput range={range} trigger={{ label: preset.label, summary, showLabel, pending }}
      placeholder={typeof first === "string" ? first : first?.[0]}
      value={value} min={preset.min} max={preset.max} isOpen={open} onOpenChange={setOpen}
      onChange={(next: PresetValueProps["value"]) => {
        const valid = dateOperand(next, range, preset.min, preset.max);
        if (next === undefined || valid !== undefined) setValue(valid);
      }}
      calendarActions={(shortcuts.length > 0 || value !== undefined) && (
        <div className="tw-date-preset-actions">
          {shortcuts.map((shortcut) => (
            <Button key={shortcut.id} size="sm" variant="secondary" fullWidth onPress={() => {
              if (setValue(shortcut.value)) setOpen(false);
            }}>{shortcut.label}</Button>
          ))}
          {value !== undefined && <Button size="sm" variant="secondary" fullWidth onPress={() => {
            if (setValue(undefined)) setOpen(false);
          }}>{filters.clearPreset(preset.label)}</Button>}
        </div>
      )} />
  );
}
