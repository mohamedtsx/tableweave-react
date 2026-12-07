import { Checkbox, CheckboxGroup, Input, Label, ListBox, NumberField, Radio, RadioGroup, Select } from "@heroui/react";
import { NumberParser } from "@internationalized/number";
import { I18nProvider } from "react-aria-components";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { BuilderField } from "../../../table/filters/builder.js";
import type { DateContext } from "../../../table/filters/dates.js";
import { ids, normalizeOperand } from "../../../table/filters/operators.js";
import type { FilterRule, FilterValue } from "../../../table/filters/types.js";
import { operatorLabel, relativeLabel, useMessages } from "../../locales/use-messages.js";
import { SearchablePicker } from "../../ui/searchable-picker/picker.js";
import { ValueEditorPopover } from "../../ui/value-editor-popover/popover.js";
import { ChoicePicker } from "./choice-picker.js";
import { DateInput } from "./date-input.js";

type Step = { kind: "field" } | { kind: "operator"; fieldId: string } | { kind: "value"; fieldId: string; operator: string };
export type Draft = Omit<FilterRule, "id">;

function Numeric({ label, value, onChange, autoFocus }: { label: string; value?: FilterValue; onChange: (next: number | null) => void; autoFocus?: boolean }) {
  const { inputLocale, messages: { filters: copy } } = useMessages();
  const parser = useMemo(() => new NumberParser(inputLocale), [inputLocale]);
  return <I18nProvider locale={inputLocale}><NumberField aria-label={label} variant="secondary" defaultValue={typeof value === "number" ? value : undefined}
    onChange={(next) => onChange(Number.isFinite(next) ? next : null)}>
    <NumberField.Group>
      <NumberField.DecrementButton aria-label={copy.decrement} />
      <NumberField.Input autoFocus={autoFocus} className="tw-number-input" onInput={(event) => {
        const next = parser.parse(event.currentTarget.value);
        onChange(Number.isFinite(next) ? next : null);
      }} />
      <NumberField.IncrementButton aria-label={copy.increment} />
    </NumberField.Group>
  </NumberField></I18nProvider>;
}

export function RuleEditor({ trigger, fields, initial, rule, rules, onAccept, dates, fieldLabels, onRemove }: {
  trigger: ReactNode;
  fields: readonly BuilderField[];
  initial: Step;
  rule?: FilterRule;
  rules: readonly FilterRule[];
  onAccept: (rule: Draft, id?: string) => string | undefined;
  onRemove: (id: string) => boolean;
  dates: DateContext;
  fieldLabels: (id: string) => Map<string, string>;
}) {
  const { messages } = useMessages();
  const { filters: copy } = messages;
  const [step, setStep] = useState(initial);
  const [value, setValue] = useState(rule?.value);
  const [open, setOpen] = useState(false);
  const currentId = useRef(rule?.id);
  const field = step.kind !== "field" ? fields.find(({ id }) => step.fieldId === id) : undefined;
  const operator = step.kind === "value" ? field?.operators.find(({ id }) => id === step.operator) : undefined;
  const editor = operator?.editor;
  const confirms = editor && ["text", "number", "number-range", "date", "date-range", "custom"].includes(editor);
  const normalized = operator ? normalizeOperand(operator, value, dates) : undefined;
  const labels = field ? fieldLabels(field.id) : new Map<string, string>();

  function accept(fieldId: string, operator: string, value?: FilterValue, keepOpen = false) {
    const id = onAccept({ fieldId, operator, ...(value === undefined ? {} : { value }) }, currentId.current);
    if (id === undefined) return;
    currentId.current = id;
    if (!keepOpen) setOpen(false);
  }

  const applyValue = () => {
    if (step.kind === "value" && normalized !== undefined) accept(step.fieldId, step.operator, value);
  };
  const applied = rules.find((entry) => entry.id === currentId.current && entry.fieldId === field?.id && entry.operator === operator?.id);
  const selected = ids(applied?.value) ? applied.value : typeof applied?.value === "string" ? [applied.value] : [];
  const source = field?.choices;
  const changeMultiple = (next: readonly string[]) => {
    if (step.kind !== "value") return;
    if (next.length) accept(step.fieldId, step.operator, next, true);
    else if (applied && onRemove(applied.id)) setOpen(false);
  };
  const pair = Array.isArray(value) ? value : [null, null];

  return (
    <ValueEditorPopover
      title={step.kind === "field" ? copy.by : step.kind === "operator" ? field?.label ?? copy.operators
        : field && operator ? copy.title(field.label, operatorLabel(messages, field.kind, operator)) : copy.value}
      trigger={trigger} isOpen={open} onOpenChange={(next) => {
        if (next) { setStep(initial); setValue(rule?.value); currentId.current = rule?.id; }
        setOpen(next);
      }}
      back={step.kind === "operator" && initial.kind === "field" ? { label: copy.backFields, onPress: () => setStep(initial) }
        : step.kind === "value" && initial.kind !== "value" ? { label: copy.backOperators, onPress: () => setStep({ kind: "operator", fieldId: step.fieldId }) }
        : undefined}
      apply={confirms ? { onPress: applyValue, isDisabled: normalized === undefined } : undefined}>
      {step.kind === "field" && <SearchablePicker label={copy.search} listLabel={copy.fields} items={fields} onChoose={(fieldId) => {
        if (fieldId !== rule?.fieldId) setValue(undefined);
        setStep({ kind: "operator", fieldId });
      }} />}
      {step.kind === "operator" && (
        <ListBox aria-label={copy.operators} autoFocus="first" onAction={(key) => {
          const operator = field?.operators.find(({ id }) => id === key);
          if (!operator) return;
          if (operator.editor === "none") accept(step.fieldId, operator.id);
          else {
            const previous = field?.operators.find(({ id }) => id === rule?.operator);
            if (operator.editor !== previous?.editor) setValue(undefined);
            setStep({ kind: "value", fieldId: step.fieldId, operator: operator.id });
          }
        }}>
          {field?.operators.map((op) => <ListBox.Item id={op.id} key={op.id}>{operatorLabel(messages, field.kind, op)}</ListBox.Item>)}
        </ListBox>
      )}
      {step.kind === "value" && operator && (
        <div className="tw-editor-fields" onKeyDownCapture={confirms ? (event) => {
          const target = event.target as Element;
          if (event.key === "Enter" && !event.nativeEvent.isComposing && !event.defaultPrevented
            && event.currentTarget.contains(target) && !target.closest("button,[role=button]")) {
            event.preventDefault(); applyValue();
          }
        } : undefined}>
          {editor === "text" && <Input aria-label={copy.value} autoFocus fullWidth variant="secondary" placeholder={copy.enterText}
            value={typeof value === "string" ? value : ""} onChange={(event) => setValue(event.currentTarget.value)} />}
          {editor === "number" && <Numeric label={copy.number} value={value} onChange={setValue} autoFocus />}
          {editor === "number-range" && <>
            <Numeric label={copy.min} value={pair[0]} onChange={(number) => setValue((before) => [number, Array.isArray(before) ? before[1] : null])} autoFocus />
            <Numeric label={copy.max} value={pair[1]} onChange={(number) => setValue((before) => [Array.isArray(before) ? before[0] : null, number])} />
          </>}
          {(editor === "date" || editor === "date-range") && <DateInput range={editor === "date-range"} value={value} onChange={setValue} />}
          {editor === "single-choice" && !source?.load && <Select aria-label={copy.choose} placeholder={copy.placeholder} selectedKey={selected[0] ?? null}
            onSelectionChange={(key) => { if (key !== null) accept(step.fieldId, step.operator, String(key)); }}>
            <Select.Trigger autoFocus><Select.Value /><Select.Indicator /></Select.Trigger>
            <Select.Popover><ListBox>{source?.items?.map(({ id, label }) => <ListBox.Item key={id} id={id}>{label}<ListBox.ItemIndicator /></ListBox.Item>)}</ListBox></Select.Popover>
          </Select>}
          {editor === "multiple-choice" && !source?.load && <CheckboxGroup aria-label={copy.chooseMany} value={[...selected]} onChange={changeMultiple}>
            {[...source?.items ?? [], ...selected.filter((id) => !source?.items?.some((item) => item.id === id)).map((id) => ({ id, label: copy.unavailable(labels.get(id) ?? id) }))].map(({ id, label }) => (
              <Checkbox key={id} value={id}><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control><Checkbox.Content>{label}</Checkbox.Content></Checkbox>
            ))}
          </CheckboxGroup>}
          {(editor === "entity" || (source?.load && (editor === "single-choice" || editor === "multiple-choice"))) && (
            <ChoicePicker source={source} labels={labels} selected={selected}
              onMultipleChange={editor === "multiple-choice" ? changeMultiple : undefined}
              choose={(id) => accept(step.fieldId, step.operator, id)} />
          )}
          {editor === "boolean" && <RadioGroup aria-label={copy.boolean} value={typeof value === "boolean" ? String(value) : undefined}
            onChange={(next) => accept(step.fieldId, step.operator, next === "true")}>
            {(["true", "false"] as const).map((option) => <Radio value={option} key={option}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control><Label>{copy[option]}</Label></Radio.Content></Radio>)}
          </RadioGroup>}
          {editor === "relative-date" && <ListBox aria-label={copy.relative} autoFocus="first" onAction={(key) => accept(step.fieldId, step.operator, String(key))}>
            {dates.relative.map((option) => <ListBox.Item key={option.id} id={option.id}>{relativeLabel(messages, option)}</ListBox.Item>)}
          </ListBox>}
          {editor === "custom" && operator.custom?.editor === "custom" && operator.custom.render({ value, onChange: setValue })}
        </div>
      )}
    </ValueEditorPopover>
  );
}
