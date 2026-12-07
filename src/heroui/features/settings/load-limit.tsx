import { Label, Radio, RadioGroup } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useMessages } from "../../locales/use-messages.js";
import { Icon } from "../../ui/icons/icon.js";

const pageSizes = [10, 25, 50, 100];

export function LoadLimit<T>({ table, pageSize }: { table: Table<T>; pageSize: number }) {
  const { messages: { settings } } = useMessages();
  return (
    <RadioGroup aria-label={settings.limit} className="tw-settings-options" variant="secondary" value={String(pageSize)} onChange={(value) => {
      const size = Number(value);
      if (size !== pageSize) table.setPagination({ pageIndex: 0, pageSize: size });
    }}>
      {pageSizes.map((size) => (
        <Radio key={size} value={String(size)}>
          <Radio.Content className="tw-settings-option">
            <Radio.Control className="tw-settings-control"><Radio.Indicator /></Radio.Control>
            <Label>{size}</Label>
            {size === pageSize && <Icon name="check" className="tw-limit-check" />}
          </Radio.Content>
        </Radio>
      ))}
    </RadioGroup>
  );
}
