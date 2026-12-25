import { Button, Dropdown, Label, ListBox, Select, Sheet, Spinner } from "@heroui/react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import type { TableweaveBuilder } from "@/table/filters/builder.js";
import { normalizeOperand } from "@/table/filters/operators.js";
import { operatorLabel, relativeLabel, useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";
import { RefreshIndicator } from "../recovery/recovery.js";
import { RuleEditor } from "./rule-editor.js";
import type { Draft } from "./rule-editor.js";
import { displayValue } from "./choice-picker.js";
import { displayDateValue } from "./date-input.js";
import { FilterSheet, SheetPanel } from "./sheet.js";

export function Filters<T>({ builder, toolbar, pending, results }: {
  builder: TableweaveBuilder<T>; toolbar: (trigger: ReactNode, pendingBesideTrigger: boolean) => ReactNode; pending: boolean;
  results: number | "loading" | "unavailable";
}) {
  const { messages: { filters: copy } } = useMessages();
  const { query, fields, apply, dates } = builder;
  const [bandOpen, setBandOpen] = useState(query.rules.length > 0);
  const [narrow, setNarrow] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [firstRule, setFirstRule] = useState(false);
  const bandId = useId();
  const serial = useRef(0);
  const toggle = useRef<HTMLButtonElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const pendingId = useRef<string>(undefined);
  const labels = useRef(new Map<string, Map<string, string>>());
  const active = query.rules.length > 0;
  const icon = <Icon name="filter" className={active ? "tw-filters-active" : undefined} />;
  const triggerLabel = active ? copy.applied(query.rules.length) : copy.label;

  function fieldLabels(id: string) {
    if (!labels.current.has(id)) labels.current.set(id, new Map());
    return labels.current.get(id)!;
  }

  useLayoutEffect(() => {
    const media = window.matchMedia("(max-width: 40rem)");
    const update = () => {
      setNarrow(media.matches);
      setSheetOpen(false);
      pendingId.current = undefined;
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [builder.enabled]);

  useLayoutEffect(() => {
    if (pendingId.current && query.rules.some(({ id }) => id === pendingId.current)) {
      pendingId.current = undefined;
      returnFocus.current = true;
      if (narrow) setFirstRule(false);
      else setBandOpen(true);
    }
  }, [narrow, query.rules]);

  useLayoutEffect(() => {
    if (!returnFocus.current) return;
    returnFocus.current = false;
    // Wait for the first picker to give way to the accepted rules.
    const frame = requestAnimationFrame(() => (narrow ? addButton : toggle).current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [bandOpen, narrow, firstRule]);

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
    if (narrow ? firstRule : !bandOpen) pendingId.current = target;
    return target;
  }

  function remove(id: string) {
    return apply({ ...query, rules: query.rules.filter((rule) => rule.id !== id) });
  }

  if (!builder.enabled) return toolbar(undefined, pending);

  const editor = { fields, rules: query.rules, dates, fieldLabels, onRemove: remove, onAccept: save, nested: narrow };
  const button = <Button isIconOnly size="sm" variant="secondary" aria-label={triggerLabel}>{icon}</Button>;
  const match = (
    <Select aria-label={copy.match} selectedKey={query.join} onSelectionChange={(key) => {
      if (key === "all" || key === "any") apply({ ...query, join: key });
    }}>
      <Select.Trigger className="tw-filters-match"><Select.Value /><Select.Indicator /></Select.Trigger>
      <Select.Popover><ListBox><ListBox.Item id="all">{copy.all}</ListBox.Item><ListBox.Item id="any">{copy.any}</ListBox.Item></ListBox></Select.Popover>
    </Select>
  );
  const rules = <Rules {...editor} />;
  const add = <RuleEditor {...editor} initial={{ kind: "field" }}
    trigger={<Button ref={addButton} variant="secondary" size={narrow ? "md" : "sm"} fullWidth={narrow}>{copy.add}</Button>} />;
  const clear = active && <Button className="tw-filters-clear" variant="secondary" size="sm" onPress={() => apply({ ...query, rules: [] })}>{copy.clear}</Button>;

  if (narrow) return toolbar(
    <FilterSheet trigger={button} isOpen={sheetOpen} onOpenChange={(open) => {
      if (open) setFirstRule(!active);
      else pendingId.current = undefined;
      setSheetOpen(open);
    }}>
      {firstRule ? <RuleEditor {...editor} initial={{ kind: "field" }} /> : (
        <SheetPanel title={copy.label} footer={<>
          {add}
          <Sheet.Close>
            <Button fullWidth isDisabled={typeof results !== "number"} isPending={results === "loading"}>
              {pending && <Spinner aria-hidden="true" size="sm" color="current" />}
              {typeof results === "number" ? copy.showResults(results)
                : results === "loading" ? copy.loadingResults : copy.resultsUnavailable}
            </Button>
          </Sheet.Close>
        </>}>
          <section className="tw-filter-sheet-rules" aria-label={copy.builder}>
            <div className="tw-filter-sheet-tools">{match}{clear}</div>
            {rules}
          </section>
        </SheetPanel>
      )}
    </FilterSheet>, pending && !sheetOpen,
  );

  const trigger = bandOpen || active ? (
    <Button ref={toggle} isIconOnly size="sm" variant="secondary" aria-label={triggerLabel}
      aria-expanded={bandOpen} aria-controls={bandOpen ? bandId : undefined} onPress={() => setBandOpen(!bandOpen)}>
      {icon}
    </Button>
  ) : <RuleEditor {...editor} initial={{ kind: "field" }} trigger={button} />;

  return (
    <>
      {toolbar(trigger, pending && !bandOpen)}
      {bandOpen && (
        <section className="tw-filters-band" id={bandId} aria-label={copy.builder}>
          {match}{rules}
          <div className="tw-refresh-control">{add}<RefreshIndicator active={pending} /></div>
          {clear}
        </section>
      )}
    </>
  );
}

function Rules(editor: Omit<ComponentProps<typeof RuleEditor>, "trigger" | "initial" | "rule">) {
  const { messages, inputLocale } = useMessages();
  const { filters: copy, common } = messages;
  const { fields, rules, dates, fieldLabels, onAccept: save, onRemove: remove } = editor;
  return rules.map((rule, index) => {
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
    const shared = { ...editor, rule, onAccept: (draft: Draft) => save(draft, rule.id) };
    return (
      <div className="tw-filters-rule" role="group" aria-label={copy.rule(index + 1, field.label)} key={rule.id}>
        <RuleEditor {...shared} initial={{ kind: "field" }}
          trigger={<Button className="tw-rule-button" size="sm" variant="ghost" aria-label={copy.fieldLabel(field.label)}><bdi>{field.label}</bdi></Button>} />
        <RuleEditor {...shared} initial={{ kind: "operator", fieldId: rule.fieldId }}
          trigger={<Button className="tw-rule-button" size="sm" variant="ghost" aria-label={copy.operatorLabel(opLabel)}><bdi>{opLabel}</bdi></Button>} />
        <div className="tw-rule-end">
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
                <Dropdown.Item id="duplicate" textValue={copy.duplicate}>
                  <Icon name="duplicate" className="text-muted" /><Label>{copy.duplicate}</Label>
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
      </div>
    );
  });
}
