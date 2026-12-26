import { functionalUpdate } from "@tanstack/react-table";
import type { Table, Updater, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import type { TableweaveOptions } from "./use-tableweave.js";

export interface TableweavePreferences {
  layout?: { desktop?: "table" | "gallery"; mobile?: "table" | "gallery" };
  columnVisibility?: Record<string, boolean>;
  singleLineCells?: boolean;
  verticalLines?: boolean;
  /** Remembered load limit. The accepted query determines the current page size. */
  pageSize?: number;
}

interface TablePreferences {
  value: TableweavePreferences;
  controlled: boolean;
  change(next: TableweavePreferences): void;
  reset(): void;
  setPageSize(size: number): void;
}

const preferencesKey = Symbol("tableweave.preferences");

export function getTablePreferences<T>(table: Table<T>): TablePreferences {
  return (table.options.meta as { [preferencesKey]: TablePreferences })[preferencesKey];
}

export function validPageSize(size: number | undefined): size is number {
  return size !== undefined && Number.isSafeInteger(size) && size > 0;
}

function hiddenColumns(ids: string[], visibility?: VisibilityState) {
  return Object.fromEntries(ids.filter((id) => visibility?.[id] === false).map((id) => [id, false]));
}

function normalize(input: TableweavePreferences, ids: string[], initial: VisibilityState, defaultPageSize: number) {
  const result: TableweavePreferences = {};
  for (const width of ["desktop", "mobile"] as const) {
    const layout = input.layout?.[width];
    if (layout === "table" || layout === "gallery") (result.layout ??= {})[width] = layout;
  }
  const visibility = input.columnVisibility;
  if (visibility && !Array.isArray(visibility)) {
    const changed = ids.filter((id) => typeof visibility[id] === "boolean" && visibility[id] !== (initial[id] ?? true));
    if (changed.length) result.columnVisibility = Object.fromEntries(changed.map((id) => [id, visibility[id]]));
  }
  if (input.singleLineCells === true) result.singleLineCells = true;
  if (input.verticalLines === true) result.verticalLines = true;
  if (validPageSize(input.pageSize) && input.pageSize !== defaultPageSize) result.pageSize = input.pageSize;
  return result;
}

export function useTablePreferences<T>(
  { columns, initialColumnVisibility, preferences, onPreferencesChange, initialPageSize, defaultPageSize: configuredSize, server }: TableweaveOptions<T>,
  pageSize: number,
  proposePageSize: (size: number) => void,
) {
  // Some controlled clients pass the live query size as initialPageSize to enable pagination.
  const [initialSize] = useState(initialPageSize ?? 10);
  const defaultPageSize = configuredSize ?? initialSize;
  if (!validPageSize(defaultPageSize)) throw new RangeError("defaultPageSize must be a positive integer");
  const ids = useMemo(() => columns.slice(1).map(({ id }) => id), [columns]);
  const [initialState] = useState(() => ({ columnVisibility: hiddenColumns(ids, initialColumnVisibility) }));
  // Recheck the available optional columns even when their order changes after mount.
  const initial = useMemo(() => hiddenColumns(ids, initialState.columnVisibility), [ids, initialState]);
  const [local, setLocal] = useState<TableweavePreferences>({});
  const source = preferences ?? local;
  const value = useMemo(() => normalize(source, ids, initial, defaultPageSize), [source, ids, initial, defaultPageSize]);
  const columnVisibility = useMemo(() => ({ ...initial, ...value.columnVisibility }), [initial, value.columnVisibility]);
  const controlled = preferences !== undefined;
  const paginated = server !== undefined || initialPageSize !== undefined;

  function change(update: Updater<TableweavePreferences>) {
    const apply = (previous: TableweavePreferences) => normalize(functionalUpdate(update, previous), ids, initial, defaultPageSize);
    if (!controlled) setLocal(apply);
    onPreferencesChange?.(apply(value));
  }

  function onColumnVisibilityChange(update: Updater<VisibilityState>) {
    change((previous) => {
      const next = functionalUpdate(update, { ...initial, ...previous.columnVisibility });
      // A missing TanStack key means visible, even for a column hidden by default.
      return { ...previous, columnVisibility: Object.fromEntries(ids.map((id) => [id, next[id] !== false])) };
    });
  }

  const settings: TablePreferences = {
    value, controlled, change,
    reset() {
      change({});
      if (paginated && pageSize !== defaultPageSize) proposePageSize(defaultPageSize);
    },
    setPageSize(size) {
      if (!paginated || !validPageSize(size) || size === pageSize) return;
      change((previous) => ({ ...previous, pageSize: size }));
      proposePageSize(size);
    },
  };
  return { initialState, columnVisibility, onColumnVisibilityChange, meta: { [preferencesKey]: settings } };
}
