import { Checkbox, CheckboxGroup, Label } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useMessages } from "../../locales/use-messages.js";

export function ShownColumns<T>({ table, visible }: { table: Table<T>; visible: string[] }) {
  const { messages: { settings } } = useMessages();
  const columns = table.getAllLeafColumns();

  return (
    <CheckboxGroup aria-label={settings.columns} className="tw-settings-options" value={visible} onChange={(values) => {
      const checked = new Set(values);
      table.setColumnVisibility((previous) => {
        const next = { ...previous };
        for (const column of columns) {
          if (column.getCanHide()) next[column.id] = checked.has(column.id);
        }
        return next;
      });
    }}>
      {columns.map((column) => {
        const label = typeof column.columnDef.header === "string" ? column.columnDef.header : column.id;
        return (
          <Checkbox key={column.id} value={column.id} variant="secondary" isDisabled={!column.getCanHide()}>
            <Checkbox.Content className="tw-settings-option">
              <Checkbox.Control className="tw-settings-control"><Checkbox.Indicator /></Checkbox.Control>
              <Label>{column.getCanHide() ? <bdi>{label}</bdi> : settings.required(label)}</Label>
            </Checkbox.Content>
          </Checkbox>
        );
      })}
    </CheckboxGroup>
  );
}
