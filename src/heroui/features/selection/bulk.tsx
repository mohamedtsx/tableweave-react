import { CloseButton } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import type { ReactNode } from "react";
import { useMessages } from "../../locales/use-messages.js";
import { Icon } from "../../ui/icons/icon.js";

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
  const { messages: { selection: copy } } = useMessages();
  return <div className="tw-bulk" role="group" aria-label={copy.bulk}>
    <span className="tw-bulk-summary" role="status">{copy.selected(ids.length, <span className="tw-bulk-count" key="count">{ids.length}</span>)}</span>
    {!obsolete && actions && <div className="tw-bulk-actions">
      {actions({ ids, rows: table.getSelectedRowModel().flatRows.map(({ original }) => original), busy, clear: onClear })}
    </div>}
    <CloseButton data-tw-clear-selection aria-label={copy.clear} onPress={onClear}><Icon name="close" /></CloseButton>
  </div>;
}
