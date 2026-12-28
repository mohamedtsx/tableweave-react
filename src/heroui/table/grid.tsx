import { Checkbox, Table } from "@heroui/react";
import type { ButtonProps, CheckboxProps } from "@heroui/react";
import { flexRender } from "@tanstack/react-table";
import type { Row, Table as TableModel } from "@tanstack/react-table";
import { createContext, useCallback, useContext, useId, useMemo, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { getTableweaveBuilder } from "@/table/filters/builder.js";
import { getTableweavePage } from "@/table/page.js";
import { getTablePreferences } from "@/table/preferences.js";
import { useDetails } from "../features/details/details.js";
import type { RecordDetails, RowContext } from "../features/details/details.js";
import { Filters } from "../features/filters/filters.js";
import { Presets } from "../features/filters/presets/presets.js";
import { Gallery, useGalleryPageScroll } from "../features/gallery/gallery.js";
import type { GalleryOptions } from "../features/gallery/gallery.js";
import { useLayoutChoice } from "../features/gallery/layout.js";
import { pageDestination, pageSummary, Pagination } from "../features/pagination/pagination.js";
import { Recovery, RecoveryStatus, RefreshIndicator } from "../features/recovery/recovery.js";
import type { TableRecovery, TableRefreshEffect } from "../features/recovery/recovery.js";
import { Bulk } from "../features/selection/bulk.js";
import type { BulkSelection } from "../features/selection/bulk.js";
import type { TableLayout } from "../features/settings/layout.js";
import { Settings } from "../features/settings/settings.js";
import { Sort } from "../features/sorting/sort.js";
import { useMessages } from "@/locales/use-messages.js";
import { Button, ButtonContext } from "@/ui/button.js";
import { useEditorSheet } from "@/ui/editor-sheet/sheet.js";
import { Icon } from "@/ui/icons/icon.js";
import { Toolbar } from "./toolbar.js";

export interface DataTableProps<T> {
  table: TableModel<T>;
  label: string;
  /** Replace this table's direct HeroUI buttons, including those in overlays. */
  components?: { Button?: ComponentType<ButtonProps> };
  getRowLabel?: (row: T) => string;
  showSettings?: boolean;
  /** Opt into responsive cards and the Auto / Table / Gallery picker in Settings. */
  gallery?: GalleryOptions<T>;
  recovery?: TableRecovery;
  /** Retained-row treatment while refreshing. Defaults to "dim". */
  refreshEffect?: TableRefreshEffect;
  bulkActions?: (selection: BulkSelection<T>) => ReactNode;
  toolbarActions?: ReactNode;
  /** Render app actions, such as opening a drawer or navigating to a record by ID. */
  rowActions?: (context: RowContext<T>) => ReactNode;
  /** @deprecated Use `rowActions` to open an app-owned record view. */
  details?: RecordDetails<T>;
}

// The collection caches row content by identity. Keep controls live even when
// the displayed page is retained across changes to the accepted query.
type Control = "selection" | "actions";
const RowControls = createContext<((id: string, kind: Control) => ReactNode) | null>(null);

function RowControl({ id, kind }: { id: string; kind: Control }) {
  return useContext(RowControls)?.(id, kind);
}

function SelectionBox(props: CheckboxProps) {
  return (
    <Checkbox slot="selection" variant="secondary" {...props}>
      <Checkbox.Content><Checkbox.Control><Checkbox.Indicator /></Checkbox.Control></Checkbox.Content>
    </Checkbox>
  );
}

export function DataTable<T>({
  table, label, getRowLabel, showSettings = false, recovery: status, refreshEffect = "dim",
  components, bulkActions, toolbarActions, rowActions, details, gallery,
}: DataTableProps<T>) {
  const { messages } = useMessages();
  const preferences = getTablePreferences(table);
  const tableLayout: TableLayout = {
    singleLine: preferences.value.singleLineCells ?? false,
    verticalLines: preferences.value.verticalLines ?? false,
  };
  function setTableLayout({ singleLine, verticalLines }: TableLayout) {
    preferences.change({ ...preferences.value, singleLineCells: singleLine, verticalLines });
  }
  const frame = useRef<HTMLDivElement>(null);
  const breakpoint = gallery ? gallery.breakpoint ?? 640 : undefined;
  const choice = useLayoutChoice(frame, breakpoint, preferences);
  const activeGallery = choice?.value === "gallery" ? gallery : undefined;
  const actionSizes = useRef<ResizeObserver>(null);
  const resultsId = useId();
  const measureActionSize = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    // Obsolete rows remove the actions. Keep their width and the height of
    // each action group, including groups that wrap on narrow screens.
    const observer = actionSizes.current ??= new ResizeObserver((entries) => {
      for (const { target, borderBoxSize: [size] } of entries) {
        if (!(target instanceof HTMLElement) || target.closest(".tw-table-content[data-obsolete]")) continue;
        if (target.classList.contains("tw-row-tools")) target.style.setProperty("--tw-actions-height", `${size.blockSize}px`);
        else target.style.setProperty("--tw-actions-width", `${size.inlineSize}px`);
      }
    });
    observer.observe(element, { box: "border-box" });
    return () => observer.unobserve(element);
  }, []);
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
  const galleryScroll = useGalleryPageScroll(table, !!activeGallery, page, recovery);
  const retained = recovery?.kind === "refreshing" || recovery?.kind === "refresh-error" ? recovery : undefined;
  const blocked = Boolean(recovery && !retained);
  const model = blocked ? undefined : table.getRowModel();
  const rows = model?.rows ?? [];
  const selection = table.options.enableRowSelection;
  const selectable = !blocked && (selection === true || typeof selection === "function");
  const obsolete = retained?.obsolete === true;
  const busy = recovery?.kind === "refreshing";
  const hasRows = rows.length > 0;
  const hasRowTools = Boolean(details || rowActions);
  const rowSelection = table.getState().rowSelection;
  // React Aria announces changes to selectedKeys. Keep all IDs stable across page changes.
  const selectedIds = useMemo(() => selectable ? Object.keys(rowSelection).filter((id) => rowSelection[id]) : [], [selectable, rowSelection]);
  const paginated = Boolean(table.options.manualPagination || table.options.getPaginationRowModel);
  const selectionLabel = paginated ? messages.selection.page : messages.selection.all;
  const showPager = paginated && page && (!blocked || ((recovery?.kind === "empty" || recovery?.kind === "no-results") && page.rowCount === 0));
  const sortable = table.getAllLeafColumns().some((column) => column.getCanSort());
  const sorting = table.getState().sorting;
  const builder = getTableweaveBuilder(table);
  const filterSheet = useEditorSheet(!!builder?.enabled);
  const sortSheet = useEditorSheet(sortable);
  const settingsSheet = useEditorSheet(showSettings);
  const presets = builder?.presets.filter((preset) => preset.kind !== "tabs" || preset.options.length > 0) ?? [];
  const hasTabs = presets.some((preset) => preset.kind === "tabs");
  const empty: TableRecovery | undefined = retained ? undefined : recovery ?? (table.getRowCount() === 0
    ? { kind: table.getPreFilteredRowModel().rows.length ? "no-results" : "empty" } : undefined);
  const record = useDetails(details, (id) => {
    if (blocked || obsolete) return;
    const loaded = table.getCoreRowModel().rowsById;
    if (Object.hasOwn(loaded, id)) return loaded[id].original;
  }, busy, frame);
  function renderActions({ id, original: row }: Row<T>) {
    return <div className="tw-row-tools" ref={activeGallery ? undefined : measureActionSize}>
      {details && <Button size="sm" variant="ghost" aria-label={messages.details.forRow(getRowLabel?.(row) ?? id)}
        aria-haspopup="dialog" isDisabled={obsolete} onPress={(event) => {
          if (event.target instanceof HTMLElement) record.open(id, event.target);
        }}>{messages.details.label}</Button>}
      {!obsolete && rowActions?.({ id, row, busy })}
    </div>;
  }

  const pending = busy ? recovery.pending : undefined;
  const [pendingCovered, setPendingCovered] = useState(false);
  const pendingPreset = typeof pending === "object"
    ? presets.find((preset) => preset.id === pending.presetId && preset.kind !== "tabs")
    : undefined;
  const needsIndicator = busy && (!pendingPreset || pendingCovered);
  const hasTools = !!builder?.enabled || sortable || showSettings;
  const hasControls = hasTools || !!toolbarActions;
  const pendingFilter = pending === "filter" && !!filterSheet?.isOpen;
  const pendingSort = pending === "sort" && !!sortSheet?.isOpen;
  const pendingSettings = pending === "page-size" && !!settingsSheet?.isOpen;
  const pendingPage = needsIndicator && !!showPager && (pending === "page" || !hasControls);
  const destination = showPager && pending === "page" ? pageDestination(page, table.getState().pagination) : undefined;
  const pendingToolbar = needsIndicator && !pendingPage && !pendingFilter && !pendingSort && !pendingSettings;
  const filterResults = busy || recovery?.kind === "loading" ? "loading"
    : recovery?.kind === "error" || recovery?.kind === "refresh-error" ? "unavailable"
    : empty ? 0 : page?.rowCount ?? "unavailable";
  const summary = showPager ? pageSummary(page, rows.length, messages.pagination) : "";
  const copy = messages.recovery;
  const announcement = destination !== undefined ? messages.pagination.loading(destination)
    : busy ? obsolete ? copy.refreshing : copy.refreshCurrent
    : retained || empty?.kind === "error" ? "" : empty ? copy[empty.kind] : `${copy.ready} ${summary}`.trimEnd();

  const toolbar = (filter?: ReactNode) => (
    <Toolbar selectable={selectable} onPendingCovered={setPendingCovered}
      presets={builder && presets.length > 0 ? <Presets builder={builder} presets={presets} resultsId={resultsId}
        pendingPreset={pendingPreset?.id} pendingCovered={pendingCovered} /> : undefined}
      pending={pendingToolbar} actions={toolbarActions}
      bulk={selectedIds.length ? (restore) => <Bulk table={table} ids={selectedIds} busy={busy} obsolete={obsolete} actions={bulkActions}
        onClear={() => { restore(); table.resetRowSelection(true); }} /> : undefined}
      tools={hasTools && <>
        {filter}
        {sortable && <Sort table={table} sheet={sortSheet} pending={pendingSort} />}
        {showSettings && <Settings table={table} choice={choice} layout={tableLayout} onLayoutChange={setTableLayout}
          sheet={settingsSheet} pending={pendingSettings} />}
      </>} />
  );

  const recoveryView = empty && <Recovery state={empty} focusFallback={frame} />;

  function renderResults() {
    if (!activeGallery) return renderTable();
    if (!hasRows) return <div className="tw-gallery-state">{recoveryView}</div>;
    return (
      <Gallery options={activeGallery} listRef={galleryScroll.list} table={table} rows={rows} label={label} getRowLabel={getRowLabel}
        selectionLabel={selectable ? selectionLabel : undefined} busy={busy} obsolete={obsolete}
        actions={hasRowTools ? renderActions : undefined} />
    );
  }

  function renderTable() {
    const eligible = selectable ? rows.filter((row) => row.getCanSelect()) : [];
    const eligibleIds = new Set(eligible.map(({ id }) => id));
    // The header and Escape operate on eligible rows on this page only.
    const pageSelected = selectable && table.getIsAllPageRowsSelected();
    const pageMixed = selectable && table.getIsSomePageRowsSelected();
    const disabledKeys = selectable ? rows.filter(({ id }) => obsolete || !eligibleIds.has(id)).map(({ id }) => id) : [];
    const controls = (id: string, kind: Control) => {
      // A collection can still have mounted cells from the outgoing page.
      if (!model || !Object.hasOwn(model.rowsById, id)) return null;
      const row = model.rowsById[id];
      if (kind === "actions") return renderActions(row);
      return <SelectionBox aria-label={messages.selection.row(getRowLabel?.(row.original) ?? id)} isDisabled={obsolete || !eligibleIds.has(id)} />;
    };

    return <RowControls.Provider value={controls}>
      <Table variant="secondary">
        <Table.ScrollContainer className="tw-table-scroll">
          <Table.Content
            aria-label={label}
            className="tw-table-content"
            data-obsolete={obsolete || undefined}
            data-single-line={tableLayout.singleLine || undefined}
            data-vertical-lines={tableLayout.verticalLines || undefined}
            selectionMode={selectable ? "multiple" : "none"}
            disabledKeys={disabledKeys.length ? disabledKeys : undefined}
            disabledBehavior="selection"
            selectedKeys={selectable ? selectedIds : undefined}
            escapeKeyBehavior={!obsolete && (pageSelected || pageMixed) ? "clearSelection" : "none"}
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
                  <SelectionBox variant="primary" aria-label={selectionLabel} isDisabled={obsolete || eligible.length === 0}
                    isSelected={pageSelected} isIndeterminate={pageMixed} />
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
              {hasRowTools && <Table.Column id="actions" className="tw-table-heading tw-table-actions-heading" ref={measureActionSize}>
                {messages.common.actions}
              </Table.Column>}
            </Table.Header>
            <Table.Body className="tw-table-body" data-has-rows={hasRows || undefined}
              data-refresh-effect={hasRows ? refreshEffect : undefined} data-refreshing={busy && hasRows || undefined}
              items={rows} dependencies={[table.getVisibleLeafColumns(), selectable, hasRowTools]} renderEmptyState={empty ? () => (
              <div className="tw-table-body-state">{recoveryView}</div>
            ) : undefined}>
              {(row) => (
                <Table.Row id={row.id}>
                  {selectable && <Table.Cell><RowControl id={row.id} kind="selection" /></Table.Cell>}
                  {row.getVisibleCells().map((cell) => (
                    <Table.Cell key={cell.id} className="tw-table-data-cell">
                      <div className="tw-table-cell-content">{flexRender(cell.column.columnDef.cell, cell.getContext())}</div>
                    </Table.Cell>
                  ))}
                  {hasRowTools && <Table.Cell><RowControl id={row.id} kind="actions" /></Table.Cell>}
                </Table.Row>
              )}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </RowControls.Provider>;
  }

  const content = (
    <div className="tw-table-frame" data-layout={activeGallery ? "gallery" : "table"}
      data-pending-width={choice?.pendingWidth ? breakpoint === 640 ? "default" : "custom" : undefined}
      ref={frame} tabIndex={-1} role="region" aria-label={label}>
      {builder ? <Filters builder={builder} toolbar={toolbar} sheet={filterSheet} pending={pendingFilter} results={filterResults} /> : toolbar()}
      {retained?.kind === "refresh-error" && <Recovery state={retained} focusFallback={frame} />}
      <div className="tw-table-results" id={hasTabs ? resultsId : undefined}
        role={hasTabs ? "tabpanel" : undefined} aria-label={hasTabs ? label : undefined}>
        {pendingToolbar && !hasControls && <div className="tw-recovery-message" aria-hidden="true">
          <RefreshIndicator active />{copy.updating}
        </div>}
        {renderResults()}
      </div>
      {showPager && <Pagination table={table} page={page} summary={summary} pending={pendingPage} destination={destination}
        onPointerPage={galleryScroll.onPointerPage} disabled={destination !== undefined || (!!table.options.manualPagination && obsolete)} />}
      <RecoveryStatus message={announcement} />
      {details && record.panel}
    </div>
  );
  return <ButtonContext value={components?.Button}>{content}</ButtonContext>;
}
