import { Button } from "@heroui/react";
import { useRef, useState } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { ids } from "@/table/filters/operators.js";
import type { ChoiceSource } from "@/table/filters/types.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";
import { ChoicePicker, displayValue } from "../choice-picker.js";
import type { PresetValueProps } from "./types.js";

export type ChoicePresetProps = PresetValueProps & { label: string; choices: ChoiceSource };

export function ChoiceEditor({ label, choices, multiple, value, setValue }: ChoicePresetProps & { multiple?: boolean }) {
  const { messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  const labels = useRef(new Map<string, string>()).current;
  const selected = ids(value) ? value : typeof value === "string" ? [value] : [];
  const description = selected.length ? displayValue(value, labels, choices) : undefined;
  return (
    <ValueEditorPopover title={label} placement="bottom start" isOpen={open} onOpenChange={setOpen}
      trigger={<Button variant="secondary" size="sm" aria-label={selected.length ? `${label}: ${description}` : label}>
        {label}{selected.length ? ` · ${multiple ? selected.length : description}` : ""}
      </Button>}>
      <div className="tw-editor-fields">
        <ChoicePicker source={choices} labels={labels} selected={selected} onMultipleChange={multiple ? setValue : undefined}
          choose={(id) => { if (setValue(id)) setOpen(false); }} />
        {selected.length > 0 && <Button size="sm" variant="ghost" onPress={() => setValue(undefined)}>{filters.clearPreset(label)}</Button>}
      </div>
    </ValueEditorPopover>
  );
}
