import { functionalUpdate, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { builderFields, builderMeta, compileBuilder } from "./filters/builder.js";
import { calendarDay, relativeDates, today } from "./filters/dates.js";
import { compilePresets, defaultPresetValues, presetOwnership } from "./filters/presets.js";
import type { BuilderQuery, FilterDates, FilterDefinition, TableweavePreset, TableweaveQuery } from "./filters/types.js";
import { pageMeta } from "./page.js";
import type { TableweavePage } from "./page.js";
import { useTablePreferences, validPageSize } from "./preferences.js";
import type { TableweavePreferences } from "./preferences.js";
import { criteriaKeys, normalizeQuery, transitionQuery } from "./query.js";

export interface TableweaveColumn<T> {
  id: string;
  header: string;
  accessor: (row: T) => unknown;
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  filter?: FilterDefinition;
}

interface TableweaveConfig<T> {
  columns: readonly TableweaveColumn<T>[];
  /** Set optional column IDs to false to hide them on the first render. Read once per mount. */
  initialColumnVisibility?: Record<string, boolean>;
  /** Supply sparse overrides to control Settings. Omit for per-mount state. */
  preferences?: TableweavePreferences;
  onPreferencesChange?: (next: TableweavePreferences) => void;
  /** Baseline omitted from saved load-limit overrides. Defaults to initialPageSize or 10. */
  defaultPageSize?: number;
  selectable?: boolean | ((row: T) => boolean);
  multiSort?: boolean;
  presets?: readonly TableweavePreset<T>[];
  dates?: FilterDates;
}

type QueryChange = (query: TableweaveQuery) => void;
type ClientOptions<T> = {
  rows: T[];
  server?: never;
  initialPageSize?: number;
  initialBuilder?: BuilderQuery;
  query?: TableweaveQuery;
  onQueryChange?: QueryChange;
};
type ServerOptions<T> = {
  rows?: never;
  initialPageSize?: never;
  initialBuilder?: never;
  query: TableweaveQuery;
  onQueryChange: QueryChange;
  server: { page: TableweavePage<T> | undefined };
};

export type TableweaveOptions<T> = TableweaveConfig<T> & (ClientOptions<T> | ServerOptions<T>) & (
  [NoInfer<T>] extends [{ id: string }] ? { getRowId?: (row: T) => string } : { getRowId: (row: T) => string }
);

const emptyBuilder: BuilderQuery = { join: "all", rules: [] };
const noPresets: readonly never[] = [];
const clock = () => new Date();
const noRows: never[] = [];

function defaultId(row: unknown): unknown {
  if (row !== null && (typeof row === "object" || typeof row === "function") && "id" in row) return row.id;
}

export function useTableweave<T>(options: TableweaveOptions<T>) {
  const {
    rows, columns, getRowId, selectable = false, initialPageSize, multiSort = false, initialBuilder,
    presets = noPresets, dates: dateOptions, query: controlled, onQueryChange, server, preferences,
  } = options;
  if (server && (!controlled || !onQueryChange || rows !== undefined || initialPageSize !== undefined || initialBuilder !== undefined)) {
    throw new Error("Server mode requires query and onQueryChange and does not accept rows, initialPageSize, or initialBuilder.");
  }
  if (initialPageSize !== undefined && !validPageSize(initialPageSize)) {
    throw new RangeError("initialPageSize must be a positive integer");
  }
  const definitions = useMemo<ColumnDef<T>[]>(
    () => columns.map(({ id, header, accessor, cell, sortable }, index) => ({
      id,
      header,
      accessorFn: accessor,
      enableHiding: index !== 0,
      enableSorting: sortable === true,
      cell: (context) => cell ? (cell(context.row.original) ?? "—") : String(context.getValue() ?? "—"),
    })),
    [columns],
  );
  const { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone, now = clock, relative = relativeDates } = dateOptions ?? {};
  const dates = useMemo(() => ({ timeZone, now, relative }), [timeZone, now, relative]);
  const fields = useMemo(() => builderFields(columns, presetOwnership(presets, columns)), [columns, presets]);
  const sortable = useMemo(() => new Set(columns.filter(({ sortable }) => sortable).map(({ id }) => id)), [columns]);
  const builderEnabled = columns.some(({ filter }) => filter !== undefined);
  const [internal, setQuery] = useState<TableweaveQuery>(() => ({
    builder: initialBuilder ?? emptyBuilder, presets: defaultPresetValues(presets), sorting: [],
    pagination: {
      pageIndex: 0,
      pageSize: initialPageSize !== undefined && validPageSize(preferences?.pageSize) ? preferences.pageSize : initialPageSize ?? 10,
    },
  }));
  const queryConfig = { fields, dates, presets, sortable, multiSort };
  const query = normalizeQuery(controlled ?? internal, queryConfig);
  if (!query) throw new Error("Tableweave query does not match the configured fields, presets, and sorting options.");
  const keys = criteriaKeys(query, fields, presets);
  const { builder: key, presets: presetKey } = keys;
  const criteria = `${key}\n${presetKey}`;
  const relativeDay = query.builder.rules.some((rule) => fields.find(({ id }) => id === rule.fieldId)?.operators.some(({ id, editor }) => id === rule.operator && editor === "relative-date"))
    ? today(now(), timeZone).toString() : undefined;
  const manual = server !== undefined;
  const page = server?.page;
  const predicate = useMemo(() => {
    if (manual) return;
    const builder = compileBuilder(key, fields, columns, { ...dates, day: calendarDay(relativeDay) });
    const tests = compilePresets(presets, JSON.parse(presetKey), columns, dates);
    return builder || tests.length ? { matches: (row: T) => tests.every((test) => test(row)) && (!builder || builder(row)) } : undefined;
  }, [manual, key, fields, columns, dates, presets, presetKey, relativeDay]);

  const propose = (draft: TableweaveQuery) => {
    const next = transitionQuery(query, draft, queryConfig, keys);
    if (!next) return false;
    if (next === query) return true;
    if (controlled && !onQueryChange) return false;
    if (!controlled) setQuery(next);
    onQueryChange?.(next);
    return true;
  };

  const settings = useTablePreferences(options, query.pagination.pageSize, (pageSize) =>
    propose({ ...query, pagination: { pageIndex: 0, pageSize } }));
  const table = useReactTable<T>({
    data: (manual ? page?.rows : rows) ?? noRows,
    columns: definitions,
    initialState: settings.initialState,
    getRowId: (row) => {
      const id = getRowId ? getRowId(row) : defaultId(row);
      if (typeof id !== "string" || !id.trim()) throw new Error("Tableweave requires a nonblank string row ID. Provide row.id or getRowId.");
      return id;
    },
    getCoreRowModel: getCoreRowModel(),
    enableRowSelection: typeof selectable === "function" ? (row) => selectable(row.original) : selectable,
    enableMultiSort: multiSort,
    manualFiltering: manual,
    manualSorting: manual,
    manualPagination: manual,
    rowCount: page?.rowCount,
    getSortedRowModel: manual ? undefined : getSortedRowModel(),
    autoResetPageIndex: false,
    state: { globalFilter: predicate, sorting: query.sorting, pagination: query.pagination, columnVisibility: settings.columnVisibility },
    onColumnVisibilityChange: settings.onColumnVisibilityChange,
    onSortingChange: (update) => propose({ ...query, sorting: functionalUpdate(update, query.sorting) }),
    onPaginationChange: (update) => propose({ ...query, pagination: functionalUpdate(update, query.pagination) }),
    meta: {
      ...settings.meta,
      ...(page && pageMeta(page)),
      ...((builderEnabled || presets.length) && builderMeta<T>({ fields, enabled: builderEnabled, dates, query: query.builder,
        apply: (builder) => propose({ ...query, builder }), presets, values: query.presets,
        setPreset: (id, value) => propose({ ...query, presets: { ...query.presets, [id]: value ?? null } }),
      })),
    },
    getFilteredRowModel: !manual && (builderEnabled || presets.length) ? getFilteredRowModel() : undefined,
    // Use the global filter once, with the original row, regardless of visibility.
    getColumnCanGlobalFilter: (column) => column.id === columns[0]?.id,
    globalFilterFn: (row, _id, filter: NonNullable<typeof predicate>) => filter.matches(row.original),
    getPaginationRowModel: initialPageSize === undefined ? undefined : getPaginationRowModel(),
  });
  const previous = useRef(criteria);
  useLayoutEffect(() => {
    if (previous.current !== criteria) {
      previous.current = criteria;
      if (Object.keys(table.getState().rowSelection).length) table.setRowSelection({});
    }
    if (initialPageSize !== undefined && !controlled) {
      const last = Math.max(0, table.getPageCount() - 1);
      if (query.pagination.pageIndex > last) table.setPageIndex(last);
    }
  });
  return table;
}
