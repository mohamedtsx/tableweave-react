import { Button, ListBox, Tooltip } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useState } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";
import { SearchablePicker } from "@/ui/searchable-picker/picker.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";

type View = { kind: "fields" } | { kind: "rules" } | { kind: "direction"; id: string; from: "fields" | "rules" };

export function Sort<T>({ table }: { table: Table<T> }) {
  const { messages: { sorting: copy } } = useMessages();
  const direction = (desc: boolean) => desc ? copy.descending : copy.ascending;
  const [view, setView] = useState<View>({ kind: "fields" });
  const rules = table.getState().sorting;
  const multi = table.options.enableMultiSort === true;
  const fields = table.getAllLeafColumns().filter((field) => field.getCanSort());
  const label = (id: string) => {
    const header = fields.find((field) => field.id === id)?.columnDef.header;
    return typeof header === "string" ? header : id;
  };
  const available = fields.filter(({ id }) => !rules.some((rule) => rule.id === id));

  function chooseDirection(id: string, desc: boolean) {
    const current = rules.find((rule) => rule.id === id);
    if (current?.desc !== desc) {
      table.setSorting(current ? rules.map((rule) => rule.id === id ? { id, desc } : rule)
        : multi ? [...rules, { id, desc }] : [{ id, desc }]);
    }
    setView({ kind: "rules" });
  }

  if (!fields.length) return null;

  const hint = view.kind === "rules"
    ? multi ? copy.multiHint : copy.singleHint
    : copy.fieldHint;

  return (
    <ValueEditorPopover
      title={view.kind === "rules" ? copy.rules : view.kind === "fields" ? copy.by : label(view.id)}
      headingExtra={view.kind !== "direction" && (
        <Tooltip>
          <Button isIconOnly size="sm" variant="ghost" aria-label={copy.about}><Icon name="info" /></Button>
          <Tooltip.Content>{hint}</Tooltip.Content>
        </Tooltip>
      )}
      onOpenChange={(open) => {
        if (!open) return;
        setView({ kind: rules.length ? "rules" : "fields" });
      }}
      back={view.kind === "direction" ? { label: copy.back, onPress: () => setView({ kind: view.from }) }
        : view.kind === "fields" && rules.length ? { label: copy.backRules, onPress: () => setView({ kind: "rules" }) }
        : undefined}
      trigger={
        <Button aria-label={rules.length ? copy.applied(rules.length) : copy.label} isIconOnly size="sm" variant="secondary">
          <Icon name="sort" className={rules.length ? "tw-sort-active" : undefined} />
        </Button>
      }
      footer={view.kind === "rules" && (
        <div className="tw-sort-actions">
          {available.length > 0 && (
            <Button size="sm" variant="secondary" fullWidth onPress={() => setView({ kind: "fields" })}>
              {multi ? copy.add : copy.changeField}
            </Button>
          )}
          <Button size="sm" variant="secondary" fullWidth onPress={() => {
            table.resetSorting(true);
            setView({ kind: "fields" });
          }}>{copy.clear}</Button>
        </div>
      )}
    >
      {view.kind === "fields" && (
        <SearchablePicker label={copy.search} listLabel={copy.fields} items={available.map(({ id }) => ({ id, label: label(id) }))}
          onChoose={(id) => setView({ kind: "direction", id, from: "fields" })} />
      )}
      {view.kind === "direction" && (
        <ListBox aria-label={copy.direction} autoFocus="first" onAction={(key) => chooseDirection(view.id, key === "desc")}>
          <ListBox.Item id="asc">{copy.ascending}</ListBox.Item>
          <ListBox.Item id="desc">{copy.descending}</ListBox.Item>
        </ListBox>
      )}
      {view.kind === "rules" && (
        <ol className="tw-sort-rules" aria-label={copy.order} role="list">
          {rules.map(({ id, desc }, index) => (
            <li key={id} className="tw-sort-rule">
              <bdi className="tw-sort-field">{label(id)}</bdi>
              <Button autoFocus={index === 0} size="sm" variant="secondary" aria-label={copy.directionFor(label(id), direction(desc))}
                onPress={() => setView({ kind: "direction", id, from: "rules" })}>
                {direction(desc)} <Icon name="chevron-down" />
              </Button>
              <Button size="sm" isIconOnly variant="danger-soft" aria-label={copy.remove(label(id))} onPress={() => {
                table.setSorting(rules.filter((rule) => rule.id !== id));
                if (rules.length === 1) setView({ kind: "fields" });
              }}><Icon name="trash" /></Button>
            </li>
          ))}
        </ol>
      )}
    </ValueEditorPopover>
  );
}
