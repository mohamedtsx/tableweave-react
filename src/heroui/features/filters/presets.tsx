import { Button, SearchField, ToggleButton, ToggleButtonGroup } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import type { TableweaveBuilder } from "../../../table/filters/builder.js";
import { dateOperand, ids } from "../../../table/filters/operators.js";
import type { FilterValue, TableweavePreset } from "../../../table/filters/types.js";
import { useMessages } from "../../locales/use-messages.js";
import { ValueEditorPopover } from "../../ui/value-editor-popover/popover.js";
import { ChoicePicker, displayValue } from "./choice-picker.js";
import { DateInput, displayDateValue } from "./date-input.js";

export function Presets<T>({ builder }: { builder: TableweaveBuilder<T> }) {
  const { messages: { filters } } = useMessages();
  return <div className="tw-presets" role="group" aria-label={filters.presets}>
    {builder.presets.map((preset) => (
      <div key={preset.id} data-tw-preset>
        <Preset preset={preset} value={Object.hasOwn(builder.values, preset.id) ? builder.values[preset.id] : undefined}
          setValue={(value) => builder.setPreset(preset.id, value)} />
      </div>
    ))}
  </div>;
}

type SetValue = (value: FilterValue | undefined) => boolean;
function Preset<T>({ preset, value, setValue }: { preset: TableweavePreset<T>; value?: FilterValue; setValue: SetValue }) {
  switch (preset.kind) {
    case "search": return <RecordSearch label={preset.label} value={typeof value === "string" ? value : ""} delay={preset.debounce ?? 300} commit={setValue} />;
    case "tabs": return (
      <ToggleButtonGroup aria-label={preset.label} size="sm" selectionMode="single" disallowEmptySelection
        selectedKeys={typeof value === "string" ? [value] : []} onSelectionChange={(keys) => {
          const [key] = keys;
          if (key !== undefined) setValue(String(key));
        }}>
        {preset.options.map((option) => <ToggleButton id={option.id} key={option.id}>{option.label}{option.count === undefined ? "" : ` (${option.count})`}</ToggleButton>)}
      </ToggleButtonGroup>
    );
    case "select": case "multi-select": return <ChoicePreset preset={preset} value={value} setValue={setValue} />;
    case "date": case "date-range": return <DatePreset preset={preset} value={value} setValue={setValue} />;
  }
}

function RecordSearch({ label, value, delay, commit }: { label: string; value: string; delay: number; commit: SetValue }) {
  const { messages: { common } } = useMessages();
  const [draft, setDraft] = useState(value);
  const send = useDebouncedCallback(commit, delay);
  useEffect(() => () => send.cancel(), [send]);
  useEffect(() => {
    send.cancel();
    setDraft((text) => text.trim() === value ? text : value);
  }, [value, send]);
  return (
    <SearchField className="tw-record-search" aria-label={label} variant="secondary" value={draft}
      onSubmit={() => { send.cancel(); commit(draft); }} onChange={(term) => {
        setDraft(term);
        if (delay === 0 || term === "") { send.cancel(); commit(term); }
        else send(term);
      }}>
      <SearchField.Group><SearchField.SearchIcon /><SearchField.Input placeholder={`${label}…`} /><SearchField.ClearButton aria-label={common.clearSearch} /></SearchField.Group>
    </SearchField>
  );
}

type ChoicePresetDefinition = Extract<TableweavePreset<never>, { kind: "select" | "multi-select" }>;
function ChoicePreset({ preset, value, setValue }: { preset: ChoicePresetDefinition; value?: FilterValue; setValue: SetValue }) {
  const { messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  const labels = useRef(new Map<string, string>()).current;
  const multiple = preset.kind === "multi-select";
  const selected = ids(value) ? value : typeof value === "string" ? [value] : [];
  return (
    <ValueEditorPopover title={preset.label} placement="bottom start" isOpen={open} onOpenChange={setOpen}
      trigger={<Button variant="secondary" size="sm" aria-label={selected.length ? `${preset.label}: ${displayValue(value, labels, preset.choices)}` : preset.label}>
        {preset.label}{selected.length ? ` · ${multiple ? selected.length : displayValue(value, labels, preset.choices)}` : ""}
      </Button>}>
      <div className="tw-editor-fields">
        <ChoicePicker source={preset.choices} labels={labels} selected={selected} onMultipleChange={multiple ? setValue : undefined}
          choose={(id) => { if (setValue(id)) setOpen(false); }} />
        {selected.length > 0 && <Button size="sm" variant="ghost" onPress={() => setValue(undefined)}>{filters.clearPreset(preset.label)}</Button>}
      </div>
    </ValueEditorPopover>
  );
}

type DatePresetDefinition = Extract<TableweavePreset<never>, { kind: "date" | "date-range" }>;
function DatePreset({ preset, value, setValue }: { preset: DatePresetDefinition; value?: FilterValue; setValue: SetValue }) {
  const { inputLocale, messages: { filters } } = useMessages();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const range = preset.kind === "date-range";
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
