import { Select } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useState } from "react";
import type { ReactNode } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";
import { EditorSheet, SheetPanel } from "@/ui/editor-sheet/sheet.js";
import { Icon } from "@/ui/icons/icon.js";

export interface BulkSelection<T> {
  ids: readonly string[];
  rows: readonly T[];
  busy: boolean;
  clear: () => void;
}

export function Bulk<T>({ table, ids, busy, obsolete, actions, onClear }: {
  table: Table<T>;
  ids: readonly string[];
  busy: boolean;
  obsolete: boolean;
  actions?: (selection: BulkSelection<T>) => ReactNode;
  onClear: () => void;
}) {
  const { messages: { selection: copy, common } } = useMessages();
  const controls = !obsolete && actions?.({
    ids, rows: table.getSelectedRowModel().flatRows.map(({ original }) => original), busy, clear: onClear,
  });
  return <div className="tw-bulk" role="group" aria-label={copy.bulk}>
    <span className="tw-visually-hidden" role="status">{copy.selected(ids.length)}</span>
    <span className="tw-bulk-count" aria-hidden="true">{ids.length}</span>
    {controls && <BulkActions title={common.actions}>{controls}</BulkActions>}
    <Button isIconOnly size="sm" variant="ghost" aria-label={copy.clear} onPress={onClear}>
      <Icon name="close" />
    </Button>
  </div>;
}

function BulkActions({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = (
    <Button className="tw-bulk-trigger" size="sm" variant="secondary">
      {title}
      <Select.Indicator aria-hidden="true" data-open={open || undefined} />
    </Button>
  );
  return (
    <EditorSheet trigger={trigger} isOpen={open} onOpenChange={setOpen}>
      <SheetPanel title={title}>
        <div className="tw-bulk-actions">{children}</div>
      </SheetPanel>
    </EditorSheet>
  );
}
