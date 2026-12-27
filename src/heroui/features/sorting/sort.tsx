import { ListBox, Tooltip } from "@heroui/react";
import type { ColumnSort, Table } from "@tanstack/react-table";
import { useLayoutEffect, useRef, useState } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";
import { EditorSheet, SheetAction, SheetPanel, type SheetState, type SheetTrigger } from "@/ui/editor-sheet/sheet.js";
import { Icon } from "@/ui/icons/icon.js";
import { SearchablePicker } from "@/ui/searchable-picker/picker.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";

type View = { kind: "fields" } | { kind: "rules" } | { kind: "direction"; id: string; from: "fields" | "rules" };

type PickerProps = {
  items: { id: string; label: string }[];
  label: (id: string) => string;
  chooseDirection: (id: string, desc: boolean) => void;
};

function Picker({ items, id, selected, onField, chooseDirection, autoFocus }: Omit<PickerProps, "label"> & {
  id?: string; selected?: boolean; onField: (id: string) => void; autoFocus: boolean;
}) {
  const { messages: { sorting: copy } } = useMessages();
  if (id === undefined) return (
    <SearchablePicker autoFocus={autoFocus} label={copy.search} listLabel={copy.fields} items={items} onChoose={onField} />
  );
  const editing = selected !== undefined;
  return (
    <ListBox aria-label={copy.direction} autoFocus={autoFocus ? "first" : false}
      selectionMode={editing ? "single" : "none"} selectedKeys={editing ? [selected ? "desc" : "asc"] : undefined}
      onSelectionChange={editing ? (keys) => {
        if (keys !== "all") chooseDirection(id, keys.size ? keys.has("desc") : selected);
      } : undefined}
      onAction={editing ? undefined : (key) => chooseDirection(id, key === "desc")}>
      <ListBox.Item id="asc" textValue={copy.ascending}>{copy.ascending}{editing && <ListBox.ItemIndicator />}</ListBox.Item>
      <ListBox.Item id="desc" textValue={copy.descending}>{copy.descending}{editing && <ListBox.ItemIndicator />}</ListBox.Item>
    </ListBox>
  );
}

function NestedSort({ trigger, rule, ...picker }: PickerProps & { trigger: SheetTrigger; rule?: ColumnSort }) {
  const { messages: { sorting: copy } } = useMessages();
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<string>();
  const id = rule?.id ?? field;
  return (
    <EditorSheet nested trigger={trigger} isOpen={open} onOpenChange={(next) => {
      if (next) setField(undefined);
      setOpen(next);
    }}>
      <SheetPanel title={id === undefined ? copy.by : picker.label(id)}
        back={field === undefined ? undefined : { label: copy.back, onPress: () => setField(undefined) }}>
        <Picker items={picker.items} id={id} selected={rule?.desc} autoFocus={field !== undefined} onField={setField} chooseDirection={(id, desc) => {
          picker.chooseDirection(id, desc);
          setOpen(false);
        }} />
      </SheetPanel>
    </EditorSheet>
  );
}

export function Sort<T>({ table, sheet, pending }: {
  table: Table<T>; sheet?: SheetState; pending: boolean;
}) {
  const { messages: { sorting: copy, common } } = useMessages();
  const direction = (desc: boolean) => desc ? copy.descending : copy.ascending;
  const [view, setView] = useState<View>({ kind: "fields" });
  const addButton = useRef<HTMLButtonElement>(null);
  const lastDirection = useRef<HTMLButtonElement>(null);
  const rules = table.getState().sorting;
  const multi = table.options.enableMultiSort === true;
  const fields = table.getAllLeafColumns().filter((field) => field.getCanSort());
  const label = (id: string) => {
    const header = fields.find((field) => field.id === id)?.columnDef.header;
    return typeof header === "string" ? header : id;
  };
  const items = fields.filter(({ id }) => !rules.some((rule) => rule.id === id)).map(({ id }) => ({ id, label: label(id) }));

  function chooseDirection(id: string, desc: boolean) {
    const current = rules.find((rule) => rule.id === id);
    if (current?.desc !== desc) {
      table.setSorting(current ? rules.map((rule) => rule.id === id ? { id, desc } : rule)
        : multi ? [...rules, { id, desc }] : [{ id, desc }]);
    }
    if (!sheet) setView({ kind: "rules" });
  }

  // A controlled app may reject the first proposal. Wait for the accepted sort.
  const firstAccepted = sheet?.isOpen && view.kind === "direction" && rules.some(({ id }) => id === view.id);
  useLayoutEffect(() => {
    if (firstAccepted) {
      setView({ kind: "rules" });
      (addButton.current ?? lastDirection.current)?.focus();
    }
  }, [firstAccepted]);

  // Adding the last available field unmounts the nested sheet's trigger.
  useLayoutEffect(() => {
    if (!sheet?.isOpen || items.length) return;
    const frame = requestAnimationFrame(() => {
      if (document.activeElement === document.body) lastDirection.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [sheet?.isOpen, items.length]);

  if (!fields.length) return null;

  const picker = { items, label, chooseDirection };
  const active = rules.length > 0;
  const trigger = (
    <Button aria-label={active ? copy.applied(rules.length) : copy.label} isIconOnly size="sm" variant="secondary">
      <Icon name="sort" className={active ? "tw-sort-active" : undefined} />
    </Button>
  );
  const showRules = view.kind === "rules" || firstAccepted;
  const title = showRules ? copy.rules : view.kind === "direction" ? label(view.id) : copy.by;
  const back = !showRules && view.kind === "direction" ? { label: copy.back, onPress: () => setView({ kind: view.from }) }
    : view.kind === "fields" && active ? { label: copy.backRules, onPress: () => setView({ kind: "rules" }) }
    : undefined;
  const add = items.length > 0 && (
    <Button ref={addButton} size={sheet ? "md" : "sm"} variant="secondary" fullWidth
      onPress={sheet ? undefined : () => setView({ kind: "fields" })}>
      {multi || !active ? copy.add : copy.changeField}
    </Button>
  );
  const content = showRules ? (
    <ol className="tw-sort-rules" aria-label={copy.order} role="list">
      {rules.map((rule, index) => {
        const { id, desc } = rule;
        const edit = (
          <Button ref={index === rules.length - 1 ? lastDirection : undefined} autoFocus={!sheet && index === 0}
            size="sm" variant="secondary" aria-label={copy.directionFor(label(id), direction(desc))}
            onPress={sheet ? undefined : () => setView({ kind: "direction", id, from: "rules" })}>
            {direction(desc)} <Icon name="chevron-down" />
          </Button>
        );
        return (
          <li key={id} className="tw-sort-rule">
            <bdi className="tw-sort-field">{label(id)}</bdi>
            {sheet ? <NestedSort {...picker} rule={rule} trigger={edit} /> : edit}
            <Button size="sm" isIconOnly variant="danger-soft" aria-label={copy.remove(label(id))} onPress={() => {
              table.setSorting(rules.filter((rule) => rule.id !== id));
              if (!sheet && rules.length === 1) setView({ kind: "fields" });
            }}><Icon name="trash" /></Button>
          </li>
        );
      })}
    </ol>
  ) : (
    <Picker {...picker} id={view.kind === "direction" ? view.id : undefined} autoFocus={!sheet || view.kind === "direction"}
      onField={(id) => setView({ kind: "direction", id, from: "fields" })} />
  );
  function onOpenChange(open: boolean) {
    if (open) setView({ kind: active ? "rules" : "fields" });
    sheet?.onOpenChange(open);
  }

  if (sheet) return (
    <EditorSheet trigger={trigger} isOpen={sheet.isOpen} onOpenChange={onOpenChange}>
      <SheetPanel title={title} back={back}
        footer={showRules && <>
          {add && <NestedSort {...picker} trigger={add} />}
          <SheetAction pending={pending}>{pending ? copy.pending : common.done}</SheetAction>
        </>}>
        {showRules && !active ? <p className="tw-sort-hint">{copy.fieldHint}</p> : content}
        {showRules && rules.length > 1 && <p className="tw-sort-hint">{copy.multiHint}</p>}
      </SheetPanel>
    </EditorSheet>
  );

  const hint = view.kind === "rules"
    ? multi ? copy.multiHint : copy.singleHint
    : copy.fieldHint;

  return (
    <ValueEditorPopover
      title={title} trigger={trigger} back={back} onOpenChange={onOpenChange}
      headingExtra={view.kind !== "direction" && (
        <Tooltip>
          <Button isIconOnly size="sm" variant="ghost" aria-label={copy.about}><Icon name="info" /></Button>
          <Tooltip.Content>{hint}</Tooltip.Content>
        </Tooltip>
      )}
      footer={showRules && add}
    >
      {content}
    </ValueEditorPopover>
  );
}
