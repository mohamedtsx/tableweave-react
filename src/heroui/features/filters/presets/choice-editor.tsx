import { Select, Spinner, selectVariants } from "@heroui/react";
import { useEffect, useMemo, useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { useMessages } from "@/locales/use-messages.js";
import { ids } from "@/table/filters/operators.js";
import type { ChoiceSource } from "@/table/filters/types.js";
import { Button } from "@/ui/button.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";
import { ChoicePicker, displayValue } from "../choice-picker.js";
import type { PresetValueProps } from "./types.js";

export type ChoicePresetProps = PresetValueProps & { label: string; choices: ChoiceSource<string | null>; showLabel: boolean };

const triggerStyles = selectVariants({ variant: "secondary" });

export function ChoiceEditor({ label, choices, showLabel, multiple, value, setValue, pending }: ChoicePresetProps & { multiple?: boolean }) {
  const { messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  // A valid proposal can still be rejected by a controlled table.
  useEffect(() => {
    if (!multiple) setOpen(false);
  }, [multiple, value]);
  const labels = useMemo(() => new Map<string, string>(), [choices.load]);
  const selected = ids(value) ? value : typeof value === "string" ? [value] : [];
  const description = selected.length ? displayValue(value, labels, choices) : undefined;
  const remaining = multiple ? Math.max(0, selected.length - 2) : 0;
  const summary = remaining > 0 ? displayValue(selected.slice(0, 2), labels, choices) : description;
  return (
    <ValueEditorPopover title={label} placement="bottom start" isOpen={open} onOpenChange={setOpen}
      footer={multiple && <Button size="sm" variant="secondary" fullWidth isDisabled={!selected.length} onPress={() => {
        if (setValue(undefined)) setOpen(false);
      }}>{filters.clearChoiceSelection}</Button>}
      trigger={<div className={triggerStyles.base({ className: "tw-choice-preset-field" })}>
        <AriaButton className={triggerStyles.trigger()} aria-label={description === undefined ? label : `${label}: ${description}`}>
          <span className={triggerStyles.value({ className: "tw-choice-preset-summary" })} data-placeholder={summary === undefined || undefined}>
            <span className="tw-preset-summary">
              {summary !== undefined && showLabel && <><bdi>{label}</bdi>{": "}</>}
              <bdi>{summary ?? label}</bdi>
            </span>
            {remaining > 0 && <bdi className="tw-choice-preset-count" dir="ltr" aria-hidden="true">+{remaining}</bdi>}
          </span>
          {pending ? <Spinner size="sm" className={triggerStyles.indicator()} aria-hidden="true" />
            : <Select.Indicator className={triggerStyles.indicator()} data-open={open || undefined} aria-hidden="true" />}
        </AriaButton>
      </div>}>
      <ChoicePicker source={choices} labels={labels} selected={selected} showSingleSelection={!multiple}
        onMultipleChange={multiple ? setValue : undefined} onNeutral={() => setValue(undefined)} choose={setValue} />
    </ValueEditorPopover>
  );
}
