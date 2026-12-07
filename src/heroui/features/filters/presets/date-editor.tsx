import { Button } from "@heroui/react";
import { useState } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { dateOperand } from "@/table/filters/operators.js";
import type { FilterValue } from "@/table/filters/types.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";
import { DateInput, displayDateValue } from "../date-input.js";
import type { DatePresetDefinition, PresetValueProps } from "./types.js";

export type DatePresetProps = PresetValueProps & { preset: DatePresetDefinition };

export function DateEditor({ preset, range = false, value, setValue }: DatePresetProps & { range?: boolean }) {
  const { inputLocale, messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const valid = dateOperand(draft, range, preset.min, preset.max);
  const commit = (next: FilterValue | undefined) => { if (setValue(next)) setOpen(false); };
  const apply = () => { if (valid !== undefined) commit(valid); };
  return (
    <ValueEditorPopover title={preset.label} placement="bottom start" isOpen={open} onOpenChange={(next) => {
      if (next) setDraft(value);
      setOpen(next);
    }} trigger={<Button className="tw-rule-value" size="sm" variant="secondary"><span><bdi>{preset.label}</bdi>{value === undefined ? null : <> · <bdi>{displayDateValue(value, inputLocale)}</bdi></>}</span></Button>}
      apply={{ onPress: apply, isDisabled: valid === undefined }}>
      <div className="tw-editor-fields" onKeyDown={(event) => {
        const target = event.target as Element;
        if (event.key === "Enter" && !event.nativeEvent.isComposing && !event.defaultPrevented
          && event.currentTarget.contains(target) && !target.closest("button,[role=button]")) { event.preventDefault(); apply(); }
      }}>
        <DateInput range={range} value={draft} onChange={setDraft} min={preset.min} max={preset.max} />
        {preset.shortcuts?.filter((shortcut) => dateOperand(shortcut.value, range, preset.min, preset.max) !== undefined).map((shortcut) => (
          <Button size="sm" variant="secondary" key={shortcut.id} onPress={() => commit(shortcut.value)}>{shortcut.label}</Button>
        ))}
        {value !== undefined && <Button size="sm" variant="ghost" onPress={() => commit(undefined)}>{filters.clearPreset(preset.label)}</Button>}
      </div>
    </ValueEditorPopover>
  );
}
