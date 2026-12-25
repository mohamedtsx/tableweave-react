import { Button, Dropdown, Label, ListBox, Select } from "@heroui/react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { TableweaveBuilder } from "@/table/filters/builder.js";
import { normalizeOperand } from "@/table/filters/operators.js";
import { operatorLabel, relativeLabel, useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";
import { RefreshIndicator } from "../recovery/recovery.js";
import { RuleEditor } from "./rule-editor.js";
import type { Draft } from "./rule-editor.js";
import { displayValue } from "./choice-picker.js";
import { displayDateValue } from "./date-input.js";

export function Filters<T>({ builder, toolbar, pending }: {
  builder: TableweaveBuilder<T>; toolbar: (trigger: ReactNode, pendingBesideTrigger: boolean) => ReactNode; pending: boolean;
}) {
  const { messages, inputLocale } = useMessages();
  const { filters: copy, common } = messages;
  const { query, fields, apply, dates } = builder;
  const [open, setOpen] = useState(query.rules.length > 0);
  const bandId = useId();
  const serial = useRef(0);
  const toggle = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const pendingId = useRef<string>(undefined);
  const labels = useRef(new Map<string, Map<string, string>>());
  const active = query.rules.length > 0;
  const icon = <Icon name="filter" className={active ? "tw-filters-active" : undefined} />;

  function fieldLabels(id: string) {
    if (!labels.current.has(id)) labels.current.set(id, new Map());
    return labels.current.get(id)!;
  }

  useLayoutEffect(() => {
    if (!open && pendingId.current && query.rules.some(({ id }) => id === pendingId.current)) {
      pendingId.current = undefined;
      returnFocus.current = true;
      setOpen(true);
    }
  }, [open, query.rules]);

  useLayoutEffect(() => {
    if (!returnFocus.current) return;
    returnFocus.current = false;
    // The first commit replaces the picker trigger; wait for the overlay's focus scope to unmount.
    const frame = requestAnimationFrame(() => toggle.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  function newId() {
    let id: string;
    do { id = `${bandId}-${++serial.current}`; } while (query.rules.some((rule) => rule.id === id));
    return id;
  }

  function save(draft: Draft, id?: string) {
    const target = id ?? newId();
    const existing = query.rules.some((rule) => rule.id === target);
    const rules = existing ? query.rules.map((rule) => rule.id === target ? { ...draft, id: target } : rule) : [...query.rules, { ...draft, id: target }];
    if (!apply({ ...query, rules })) return;
    if (!open) pendingId.current = target;
    return target;
  }

  function remove(id: string) {
    return apply({ ...query, rules: query.rules.filter((rule) => rule.id !== id) });
  }

  const trigger = open || active ? (
    <Button ref={toggle} isIconOnly size="sm" variant="secondary" aria-label={active ? copy.applied(query.rules.length) : copy.label}
      aria-expanded={open} aria-controls={open ? bandId : undefined} onPress={() => setOpen(!open)}>
      {icon}
    </Button>
  ) : (
    <RuleEditor fields={fields} rules={query.rules} initial={{ kind: "field" }} onAccept={save} dates={dates} fieldLabels={fieldLabels} onRemove={remove}
      trigger={<Button isIconOnly size="sm" variant="secondary" aria-label={copy.label}>{icon}</Button>} />
  );

  return (
    <>
      {toolbar(builder.enabled ? trigger : undefined, pending && !open)}
      {open && (
        <section className="tw-filters-band" id={bandId} aria-label={copy.builder}>
          <Select aria-label={copy.match} selectedKey={query.join} onSelectionChange={(key) => {
            if (key === "all" || key === "any") apply({ ...query, join: key });
          }}>
            <Select.Trigger className="tw-filters-match"><Select.Value /><Select.Indicator /></Select.Trigger>
            <Select.Popover><ListBox><ListBox.Item id="all">{copy.all}</ListBox.Item><ListBox.Item id="any">{copy.any}</ListBox.Item></ListBox></Select.Popover>
          </Select>
          {query.rules.map((rule, index) => {
            const field = fields.find(({ id }) => id === rule.fieldId)!;
            const operator = field.operators.find(({ id }) => id === rule.operator)!;
            const inverse = field.operators.find(({ id }) => id === operator.inverse);
            const reverseValue = inverse ? normalizeOperand(inverse, rule.value, dates) : undefined;
            const canNegate = inverse && (inverse.editor === "none" || reverseValue !== undefined);
            const relative = operator.editor === "relative-date" ? dates.relative.find(({ id }) => id === rule.value) : undefined;
            const label = relative ? relativeLabel(messages, relative)
              : operator.editor === "boolean" && typeof rule.value === "boolean" ? copy[rule.value ? "true" : "false"]
              : operator.editor === "date" || operator.editor === "date-range" ? displayDateValue(rule.value, inputLocale)
              : displayValue(rule.value, fieldLabels(field.id), field.choices);
            const opLabel = operatorLabel(messages, field.kind, operator);
            const shared = { fields, rule, rules: query.rules, dates, fieldLabels, onRemove: remove, onAccept: (draft: Draft) => save(draft, rule.id) };
            return (
              <div className="tw-filters-rule" role="group" aria-label={copy.rule(index + 1, field.label)} key={rule.id}>
                <RuleEditor {...shared} initial={{ kind: "field" }}
                  trigger={<Button className="tw-rule-button" size="sm" variant="ghost" aria-label={copy.fieldLabel(field.label)}><bdi>{field.label}</bdi></Button>} />
                {field.operators.length === 1 ? <bdi className="tw-rule-operator">{opLabel}</bdi> : (
                  <RuleEditor {...shared} initial={{ kind: "operator", fieldId: rule.fieldId }}
                    trigger={<Button className="tw-rule-button" size="sm" variant="ghost" aria-label={copy.operatorLabel(opLabel)}><bdi>{opLabel}</bdi></Button>} />
                )}
                {operator.editor !== "none" && <RuleEditor {...shared} initial={{ kind: "value", fieldId: rule.fieldId, operator: rule.operator }}
                  trigger={<Button className="tw-rule-button tw-rule-value" size="sm" variant="secondary" aria-label={copy.valueLabel(label)}><span><bdi>{label}</bdi></span></Button>} />}
                <Dropdown>
                  <Button className="tw-rule-button" size="sm" variant="ghost" isIconOnly aria-label={copy.ruleOptions(index + 1)}>⋯</Button>
                  <Dropdown.Popover>
                    <Dropdown.Menu aria-label={copy.options} onAction={(key) => {
                      if (key === "duplicate") save(rule);
                      else if (key === "remove") remove(rule.id);
                      else if (key === "negate" && canNegate) save({ fieldId: rule.fieldId, operator: inverse.id, value: reverseValue }, rule.id);
                    }}>
                      <Dropdown.Item id="duplicate" textValue={copy.duplicate} >
                        <Icon name="duplicate" className="text-muted"/><Label>{copy.duplicate}</Label>
                      </Dropdown.Item>
                      {canNegate && <Dropdown.Item id="negate" className="text-muted" textValue={copy.negate}>
                        <Icon name="negate" /><Label>{copy.negate}</Label>
                      </Dropdown.Item>}
                      <Dropdown.Item id="remove" className="text-muted" textValue={common.remove}>
                        <Icon name="trash" /><Label>{common.remove}</Label>
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown.Popover>
                </Dropdown>
              </div>
            );
          })}
          <div className="tw-refresh-control">
            <RuleEditor fields={fields} rules={query.rules} initial={{ kind: "field" }} onAccept={save} dates={dates} fieldLabels={fieldLabels} onRemove={remove}
              trigger={<Button variant="secondary" size="sm">{copy.add}</Button>} />
            <RefreshIndicator active={pending} />
          </div>
          {active && <Button className="tw-filters-clear" variant="secondary" size="sm" onPress={() => apply({ ...query, rules: [] })}>{copy.clear}</Button>}
        </section>
      )}
    </>
  );
}
