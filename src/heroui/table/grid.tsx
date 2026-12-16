import { Button, Checkbox, Table } from "@heroui/react";
import { flexRender } from "@tanstack/react-table";
import type { Table as TableModel } from "@tanstack/react-table";
import { useCallback, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { getTableweaveBuilder } from "@/table/filters/builder.js";
import { getTableweavePage } from "@/table/page.js";
import { useDetails } from "../features/details/details.js";
import type { RecordDetails, RowContext } from "../features/details/details.js";
import { Filters } from "../features/filters/filters.js";
import { Presets } from "../features/filters/presets/presets.js";
import { Pagination } from "../features/pagination/pagination.js";
import { Recovery, RefreshIndicator } from "../features/recovery/recovery.js";
import type { TableRecovery } from "../features/recovery/recovery.js";
import { Bulk } from "../features/selection/bulk.js";
import type { BulkSelection } from "../features/selection/bulk.js";
import type { TableLayout } from "../features/settings/layout.js";
import { Settings } from "../features/settings/settings.js";
import { Sort } from "../features/sorting/sort.js";
import { useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";
import { Toolbar } from "./toolbar.js";

export interface DataTableProps<T> {
  table: TableModel<T>;
  label: string;
  getRowLabel?: (row: T) => string;
  showSettings?: boolean;
  recovery?: TableRecovery;
  bulkActions?: (selection: BulkSelection<T>) => ReactNode;
  toolbarActions?: ReactNode;
  /** Render app actions, such as opening a drawer or navigating to a record by ID. */
  rowActions?: (context: RowContext<T>) => ReactNode;
  /** @deprecated Use `rowActions` to open an app-owned record view. */
  details?: RecordDetails<T>;
}

function SelectionBox({ label, disabled, variant = "secondary" }: { label: string; disabled?: boolean; variant?: "primary" | "secondary" }) {
  return (
    <Checkbox aria-label={label} slot="selection" variant={variant} isDisabled={disabled || undefined}>
      <Checkbox.Content><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control></Checkbox.Content>
    </Checkbox>
  );
}

export function DataTable<T>({ table, label, getRowLabel, showSettings = false, recovery: status, bulkActions, toolbarActions, rowActions, details }: DataTableProps<T>) {
  const { messages } = useMessages();
  const [layout, setLayout] = useState<TableLayout>({ singleLine: false, verticalLines: false });
  const frame = useRef<HTMLDivElement>(null);
  const resultsId = useId();
  const measureHeader = useCallback((header: HTMLTableSectionElement | HTMLDivElement | null) => {
    const scroll = header?.closest<HTMLElement>(".tw-table-scroll");
    if (!header || !scroll) return;
    // Reserve space in the scroll container rather than stretching native table rows.
    const update = () => scroll.style.setProperty("--tw-table-header-height", `${header.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header, { box: "border-box" });
    return () => observer.disconnect();
  }, []);
  const page = getTableweavePage(table);
  const recovery: TableRecovery | undefined = page === undefined
    ? status?.kind === "refresh-error" ? { kind: "error", action: status.action }
      : !status || status.kind === "refreshing" ? { kind: "loading" } : status
    : status;
  const retained = recovery?.kind === "refreshing" || recovery?.kind === "refresh-error" ? recovery : undefined;
  const blocked = Boolean(recovery && !retained);
  const rows = blocked ? [] : table.getRowModel().rows;
  const selection = table.options.enableRowSelection;
  const selectable = !blocked && (selection === true || typeof selection === "function");
  const obsolete = retained?.obsolete === true;
  const busy = recovery?.kind === "refreshing";
  const selectedIds = selectable ? Object.entries(table.getState().rowSelection).flatMap(([id, selected]) => selected ? [id] : []) : [];
  const eligible = selectable ? rows.filter((row) => row.getCanSelect()) : [];
  const eligibleIds = new Set(eligible.map(({ id }) => id));
  const disabledKeys = selectable ? rows.filter(({ id }) => obsolete || !eligibleIds.has(id)).map(({ id }) => id) : [];
  const paginated = Boolean(table.options.manualPagination || table.options.getPaginationRowModel);
  const showPager = paginated && page && (!blocked || ((recovery?.kind === "empty" || recovery?.kind === "no-results") && page.rowCount === 0));
  const sortable = table.getAllLeafColumns().some((column) => column.getCanSort());
  const sorting = table.getState().sorting;
  const builder = getTableweaveBuilder(table);
  const hasPresets = Boolean(builder?.presets.length);
  const hasTabs = builder?.presets.some((preset) => preset.kind === "tabs" && preset.options.length > 0);
  const empty: TableRecovery | undefined = retained ? undefined : recovery ?? (table.getRowCount() === 0
    ? { kind: table.getPreFilteredRowModel().rows.length ? "no-results" : "empty" } : undefined);
  const record = useDetails(details, (id) => {
    if (blocked || obsolete) return;
    const loaded = table.getCoreRowModel().rowsById;
    if (Object.hasOwn(loaded, id)) return loaded[id].original;
  }, busy, frame);
  const hasRowTools = Boolean(details || rowActions);
  const pending = recovery?.kind === "refreshing" ? recovery.pending : undefined;
  const toolbar = (filter?: ReactNode) => {
    const hasQuery = Boolean(filter || sortable);
    const queryBusy = busy && pending === "query" && hasQuery;
    return <Toolbar
      presets={hasPresets ? <Presets builder={builder} resultsId={resultsId} refreshing={busy && !queryBusy}
        pendingPreset={typeof pending === "object" ? pending.presetId : undefined} /> : undefined}
      refresh={!hasPresets && (busy || selectable || hasQuery || showSettings || toolbarActions)
        ? <RefreshIndicator active={busy && !queryBusy} local={false} /> : undefined}
      selectable={selectable}
      bulk={selectedIds.length ? (restore) => <Bulk table={table} ids={selectedIds} busy={busy} obsolete={obsolete} actions={bulkActions}
        onClear={() => { restore(); table.resetRowSelection(true); }} /> : undefined}
      query={hasQuery ? <><RefreshIndicator active={queryBusy} local={false} />{filter}{sortable && <Sort table={table} />}</> : undefined}
      settings={showSettings && <Settings table={table} layout={layout} onLayoutChange={setLayout} />}
      actions={toolbarActions} />;
  };

  return (
    <div className="tw-table-frame" ref={frame} tabIndex={-1} role="region" aria-label={label}>
      {builder ? <Filters builder={builder} toolbar={toolbar} /> : toolbar()}
      {retained?.kind === "refresh-error" && <Recovery state={retained} />}
      <Table variant="secondary" id={hasTabs ? resultsId : undefined} role={hasTabs ? "tabpanel" : undefined}
        aria-label={hasTabs ? label : undefined}>
        <Table.ScrollContainer className="tw-table-scroll">
          <Table.Content
            aria-label={label}
            className="tw-table-content"
            data-single-line={layout.singleLine || undefined}
            data-vertical-lines={layout.verticalLines || undefined}
            selectionMode={selectable ? "multiple" : "none"}
            disabledKeys={disabledKeys.length ? disabledKeys : undefined}
            disabledBehavior="selection"
            selectedKeys={selectable ? eligible.filter((row) => row.getIsSelected()).map((row) => row.id) : undefined}
            onSelectionChange={selectable && !obsolete && eligible.length ? (keys) => {
              table.setRowSelection((previous) => {
                // HeroUI's collection contains only the displayed page.
                const next = { ...previous };
                for (const row of eligible) {
                  if (keys === "all" || keys.has(row.id)) next[row.id] = true;
                  else delete next[row.id];
                }
                return next;
              });
            } : undefined}
          >
            <Table.Header ref={measureHeader}>
              {selectable && (
                <Table.Column id="selection" className="tw-table-heading">
                  <SelectionBox variant="primary" label={paginated ? messages.selection.page : messages.selection.all} disabled={obsolete || eligible.length === 0} />
                </Table.Column>
              )}
              {table.getFlatHeaders().map((header, index) => {
                const rank = sorting.findIndex(({ id }) => id === header.column.id);
                const direction = rank < 0 ? undefined : sorting[rank].desc ? "descending" : "ascending";
                const content = flexRender(header.column.columnDef.header, header.getContext());
                return (
                  <Table.Column key={header.id} id={`data:${header.id}`} className="tw-table-heading" isRowHeader={index === 0} ref={rank === 0 && direction ? (element) => {
                    // React Aria only emits aria-sort for interactive headers. This header reports, but does not change, sorting.
                    element?.setAttribute("aria-sort", direction);
                    return () => element?.removeAttribute("aria-sort");
                  } : undefined}>
                    {direction ? (
                      <span className="tw-sort-header">
                        {content}
                        <span className="tw-sort-header" role={rank > 0 ? "img" : undefined}
                          aria-label={rank > 0 ? messages.sorting.priority(rank + 1, messages.sorting[direction]) : undefined} aria-hidden={rank === 0 || undefined}>
                          <Icon name="chevron-down" className={direction === "ascending" ? "tw-sort-asc" : undefined} />
                          {rank > 0 && rank + 1}
                        </span>
                      </span>
                    ) : content}
                  </Table.Column>
                );
              })}
              {hasRowTools && <Table.Column id="actions" className="tw-table-heading">{messages.details.actions}</Table.Column>}
            </Table.Header>
            <Table.Body renderEmptyState={empty ? () => (
              <div className="tw-table-body-state"><Recovery state={empty} /></div>
            ) : undefined}>
              {rows.map((row) => (
                <Table.Row key={row.id} id={row.id}>
                  {selectable && (
                    <Table.Cell><SelectionBox label={messages.selection.row(getRowLabel?.(row.original) ?? row.id)} disabled={obsolete || !eligibleIds.has(row.id)} /></Table.Cell>
                  )}
                  {row.getVisibleCells().map((cell) => (
                    <Table.Cell key={cell.id} className="tw-table-data-cell">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Table.Cell>
                  ))}
                  {hasRowTools && <Table.Cell>
                    <div className="tw-row-tools">
                      {details && <Button size="sm" variant="ghost" aria-label={messages.details.forRow(getRowLabel?.(row.original) ?? row.id)}
                        aria-haspopup="dialog" isDisabled={obsolete} onPress={(event) => {
                          if (event.target instanceof HTMLElement) record.open(row.id, event.target);
                        }}>{messages.details.label}</Button>}
                      {!obsolete && rowActions?.({ id: row.id, row: row.original, busy })}
                    </div>
                  </Table.Cell>}
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      {showPager && <Pagination table={table} page={page} disabled={!!table.options.manualPagination && obsolete} />}
      {details && record.panel}
    </div>
  );
}
