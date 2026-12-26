import { Label, Radio, RadioGroup } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useMessages } from "@/locales/use-messages.js";
import { getTablePreferences } from "@/table/preferences.js";
import { Icon } from "@/ui/icons/icon.js";

const pageSizes = [10, 25, 50, 100];

export function LoadLimit<T>({ table, pageSize }: { table: Table<T>; pageSize: number }) {
  const { messages: { settings } } = useMessages();
  return (
    <RadioGroup aria-label={settings.limit} className="tw-settings-options" variant="secondary" value={String(pageSize)} onChange={(value) => {
      const size = Number(value);
      if (size !== pageSize) getTablePreferences(table).setPageSize(size);
    }}>
      {pageSizes.map((size) => (
        <Radio key={size} value={String(size)}>
          <Radio.Content className="tw-editor-radio-row">
            <Radio.Control><Radio.Indicator /></Radio.Control>
            <Label>{size}</Label>
            {size === pageSize && <Icon name="check" className="tw-limit-check" />}
          </Radio.Content>
        </Radio>
      ))}
    </RadioGroup>
  );
}
