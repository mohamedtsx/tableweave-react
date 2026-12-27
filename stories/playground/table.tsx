import { Button, Drawer, I18nProvider, Sheet } from "@heroui/react";
import { flexRender } from "@tanstack/react-table";
import type { Row, Table } from "@tanstack/react-table";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { getTableweaveBuilder, getTableweavePage, useTableweave } from "tableweave";
import type { TableweaveOptions, TableweavePage, TableweavePreferences, TableweaveQuery } from "tableweave";
import { DataTable } from "tableweave/heroui";
import type { TablePendingTarget, TableRecovery } from "tableweave/heroui";
import { serverCriteria } from "./config.js";
import type { Config } from "./config.js";
import { canSelect, initialColumnVisibility, renderWorkCard } from "./data.js";
import type { RecordRow } from "./data.js";
import { EditorControl } from "./editors.js";

type Options = Pick<TableweaveOptions<RecordRow>, "columns" | "selectable" | "presets" | "multiSort" | "dates">;
export type Proposal = { query: TableweaveQuery; accepted: boolean };
interface Props {
  config: Config; options: Options; rows: RecordRow[]; query: TableweaveQuery; proposal?: Proposal;
  target?: TablePendingTarget;
  onQuery: (query: TableweaveQuery) => void; correctPage: (pageIndex: number) => void; restore: () => void;
  replaceRow: (id: string) => void; restoreRows: () => void;
}

export const selectionFor = (value: Config["selection"]) => value === "eligible" ? canSelect : value === "none" ? () => false : value === "all";

const retains = (state: Config["recovery"]) => state === "refreshing" || state === "tab-refresh" || state === "refresh-error"
  || state === "obsolete" || state === "obsolete-error";
const hidesRows = (state?: TableRecovery) => Boolean(state && state.kind !== "refreshing" && state.kind !== "refresh-error");
const responseDelay = 5_000;

function fixturePage(matching: Row<RecordRow>[], pageIndex: number, pageSize: number): TableweavePage<RecordRow> {
  const index = Math.min(pageIndex, Math.max(0, Math.ceil(matching.length / pageSize) - 1));
  return { rows: matching.slice(index * pageSize, (index + 1) * pageSize).map(({ original }) => original),
    rowCount: matching.length, pagination: { pageIndex: index, pageSize } };
}

export function ClientTable(props: Props) {
  const { config, options, rows, query, onQuery, correctPage } = props;
  const table = useTableweave({ ...options, rows, initialColumnVisibility, query: config.policy === "local" ? undefined : query,
    initialPageSize: config.pagination ? query.pagination.pageSize : undefined, onQueryChange: onQuery });
  const last = Math.max(0, table.getPageCount() - 1);
  useLayoutEffect(() => {
    if (config.pagination && config.policy !== "local" && query.pagination.pageIndex > last) correctPage(last);
  }, [config.pagination, config.policy, query.pagination.pageIndex, last, correctPage]);
  return <Preview {...props} table={table} />;
}

export function ServerTable(props: Props) {
  const { options, rows, query, config, onQuery, correctPage, target, restore } = props;
  const source = useTableweave({ ...options, selectable: false, rows, query });
  const matching = source.getRowModel().rows;
  const { pageSize, pageIndex } = query.pagination;
  const criteria = serverCriteria(query);
  const request = JSON.stringify([criteria, pageIndex, pageSize]);
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState<{ sourceRows: RecordRow[]; request: string; attempt: number }>();
  // Manual hold can start with a seeded prior response; normal requests never do.
  const [response, setResponse] = useState(() => retains(config.recovery)
    ? { sourceRows: rows, criteria, attempt: 0, page: fixturePage(matching, pageIndex, pageSize) } : undefined);
  const current = response?.sourceRows === rows && response.criteria === criteria
    && response.page.pagination.pageIndex === pageIndex && response.page.pagination.pageSize === pageSize;
  const ready = current && response.attempt === attempt;
  const immediate = config.recovery === "ready" && config.responses === "immediate";
  const failedRequest = config.responses === "fail-once" && failure?.sourceRows === rows && failure.request === request;
  const failed = failedRequest && failure.attempt === attempt;
  useLayoutEffect(() => {
    if (config.recovery !== "ready" || ready || failed) return;
    const complete = () => {
      if (config.responses === "fail-once" && !failedRequest) {
        setFailure({ sourceRows: rows, request, attempt });
        return;
      }
      const page = fixturePage(matching, pageIndex, pageSize);
      setFailure(undefined);
      setResponse({ sourceRows: rows, criteria, attempt, page });
      if (page.pagination.pageIndex !== pageIndex) correctPage(page.pagination.pageIndex);
    };
    if (immediate) {
      complete();
      return;
    }
    const timer = window.setTimeout(complete, responseDelay);
    return () => window.clearTimeout(timer);
  }, [config.recovery, config.responses, ready, failed, failedRequest, immediate, matching, rows, criteria, request, attempt, pageIndex, pageSize, correctPage]);

  let recovery = config.recovery;
  if (recovery === "ready" && !ready && !immediate) {
    recovery = failed ? (response ? "refresh-error" : "error")
      : response ? "refreshing" : "loading";
  } else if (retains(recovery) && !response) {
    recovery = recovery.endsWith("-error") ? "error" : "loading";
  }
  const pending = (config.recovery === "ready" || config.recovery === "tab-refresh") && !current ? target : undefined;
  const page = immediate && !ready ? fixturePage(matching, pageIndex, pageSize)
    : recovery === "ready" || retains(recovery) ? response?.page : undefined;
  const [preferences, setPreferences] = useState<TableweavePreferences>({});
  const table = useTableweave({ ...options, initialColumnVisibility, query, onQueryChange: onQuery, server: { page },
    preferences, onPreferencesChange: setPreferences, defaultPageSize: 10 });
  const empty = page?.rowCount === 0 && recovery === "ready" ? (rows.length ? "no-results" : "empty") : undefined;
  return <Preview {...props} table={table} recoveryState={recovery} pending={pending}
    automaticallyObsolete={!current} empty={empty} restore={() => {
      if (config.recovery !== "tab-refresh") {
        if (recovery === "error") setResponse(undefined);
        setAttempt((value) => value + 1);
      }
      restore();
    }} />;
}

function recoveryFor(state: Config["recovery"], obsolete: boolean, restore: () => void, pending?: TablePendingTarget): TableRecovery | undefined {
  switch (state) {
    case "loading": return { kind: "loading" };
    case "error": return { kind: "error", action: { label: "Retry", onPress: restore } };
    case "tab-refresh": return { kind: "refreshing", obsolete, pending: pending ?? { presetId: "status" } };
    case "refreshing": case "obsolete": return { kind: "refreshing", obsolete: obsolete || state === "obsolete", pending };
    case "refresh-error": case "obsolete-error": return { kind: "refresh-error", obsolete: obsolete || state === "obsolete-error", action: { label: "Retry update", onPress: restore } };
  }
}

function NativeTable({ table, recovery, showVisibility }: { table: Table<RecordRow>; recovery?: TableRecovery; showVisibility: boolean }) {
  const blocked = hidesRows(recovery);
  const readonly = recovery && "obsolete" in recovery && recovery.obsolete;
  const pagination = getTableweavePage(table);
  return <div className="lab-native">
    {recovery && <p role={recovery.kind.includes("error") ? "alert" : "status"}>{({ loading: "Loading records…", error: "Could not load records.", refreshing: "Updating records…",
      "refresh-error": "Could not update records.", empty: "No records available.", "no-results": "No matching records." })[recovery.kind]}
      {"action" in recovery && recovery.action && <Button size="sm" onPress={recovery.action.onPress}>{recovery.action.label}</Button>}</p>}
    {showVisibility && <div className="lab-inline">{table.getAllLeafColumns().map((col) => <label key={col.id}>
      <input type="checkbox" checked={col.getIsVisible()} disabled={!col.getCanHide()} onChange={col.getToggleVisibilityHandler()} /> {String(col.columnDef.header)}</label>)}</div>}
    {!blocked && <div className="lab-native-scroll"><table aria-label="Native project work">
      <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{table.options.enableRowSelection && <th scope="col">Select</th>}
      {group.headers.map((header) => <th scope="col" key={header.id}>{header.column.getCanSort() ? <button type="button" onClick={header.column.getToggleSortingHandler()}
          title="Toggle sort">{flexRender(header.column.columnDef.header, header.getContext())} {header.column.getIsSorted() === "asc" ? "↑" : header.column.getIsSorted() ? "↓" : ""}</button>
          : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead>
      <tbody>{table.getRowModel().rows.map((row) => <tr key={row.id}>{table.options.enableRowSelection && <td><input type="checkbox" aria-label={`Select ${row.id}`}
        checked={row.getIsSelected()} disabled={!row.getCanSelect() || readonly} onChange={row.getToggleSelectedHandler()} /></td>}
        {row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
    </table></div>}
    {!blocked && pagination && (table.options.manualPagination || table.options.getPaginationRowModel) && <nav className="lab-inline" aria-label="Native table pages">
      <Button size="sm" variant="secondary" isDisabled={readonly || !table.getCanPreviousPage()} onPress={() => table.previousPage()}>Previous page</Button>
      <span>Page {pagination.pagination.pageIndex + 1} · {pagination.rowCount} records</span>
      <Button size="sm" variant="secondary" isDisabled={readonly || !table.getCanNextPage()} onPress={() => table.nextPage()}>Next page</Button>
    </nav>}
  </div>;
}

function Preview({ table, config, query, proposal, restore, replaceRow, restoreRows, recoveryState = config.recovery, pending, automaticallyObsolete = false, empty }: Props & {
  table: Table<RecordRow>; recoveryState?: Config["recovery"]; pending?: TablePendingTarget; automaticallyObsolete?: boolean; empty?: "empty" | "no-results";
}) {
  const [restored, setRestored] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  useLayoutEffect(() => {
    if (config.selection === "none" || config.selection === "off") table.resetRowSelection(true);
    if (config.selection === "eligible") table.setRowSelection((before) => Object.fromEntries(Object.entries(before).filter(([id]) => {
      const row = table.getCoreRowModel().rowsById[id];
      return !row || canSelect(row.original);
    })));
  }, [table, config.selection]);

  const recovery = recoveryFor(recoveryState, automaticallyObsolete, restore, pending) ?? (empty ? { kind: empty } : undefined);
  const blocked = hidesRows(recovery);
  const page = getTableweavePage(table);
  const displayed = blocked && (recovery?.kind === "loading" || recovery?.kind === "error") ? undefined : page;
  const rows = blocked ? [] : table.getRowModel().rows;
  const selected = Object.keys(table.getState().rowSelection).filter((id) => table.getState().rowSelection[id]);
  useLayoutEffect(() => {
    if (!selected.length) setReviewing(false);
  }, [selected.length]);
  const builder = getTableweaveBuilder(table);
  const accepted: TableweaveQuery = { builder: builder?.query ?? query.builder, presets: builder?.values ?? {}, sorting: table.getState().sorting, pagination: table.getState().pagination };
  const activeSearch = accepted.presets.search;
  const obsolete = Boolean(recovery && "obsolete" in recovery && recovery.obsolete);
  const [openId, setOpenId] = useState<string>();
  const opener = useRef<HTMLElement>(null);
  const preview = useRef<HTMLElement>(null);
  const record = config.renderer === "styled" && config.details && !obsolete && openId !== undefined
    ? rows.find(({ id }) => id === openId)?.original : undefined;
  useLayoutEffect(() => {
    if (!record) setOpenId(undefined);
  }, [record]);

  // Let the drawer restore grid focus first, then move from the row to the action.
  const restoreOnExit = useCallback((backdrop: HTMLElement | null) => {
    if (backdrop) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const button = opener.current;
      const target = button?.isConnected && !button.matches(':disabled,[aria-disabled="true"]') ? button : preview.current;
      target?.focus({ preventScroll: true });
    }));
  }, []);

  return <>
    <section className="lab-preview" aria-label="Live table" ref={preview} tabIndex={-1} dir={config.locale === "ar-EG" ? "rtl" : "ltr"}>
      {config.renderer === "styled" && (
        <div aria-live="polite" lang={config.locale === "ar-EG" ? "ar-EG" : "en"}>
          {proposal && !proposal.accepted && <p className="lab-notice">
            {config.locale === "ar-EG" ? "رفض التطبيق التغيير الأخير." : "The app rejected the last change."}
            {typeof activeSearch === "string" && <>
              {config.locale === "ar-EG" ? " البحث المطبّق: " : " Active search: "}<bdi>{activeSearch}</bdi>
            </>}
          </p>}
        </div>
      )}
      {config.recovery === "tab-refresh" && <div className="lab-inline lab-pulse-preview">
        <p><strong>Pulse preview</strong> · Change a filter or page to load new results.</p>
        <Button size="sm" variant="secondary" onPress={() => {
          preview.current?.focus({ preventScroll: true });
          restore();
        }}>Resume results</Button>
      </div>}
      {config.renderer === "styled" && config.bulkActions && !blocked && selected.length > 0 && (
        <div role="status">
          {reviewing && <p className="lab-notice"><bdi>{selected.length} selected · {table.getSelectedRowModel().flatRows.length} currently loaded.</bdi></p>}
        </div>
      )}
      <I18nProvider locale={config.locale}>
        {config.renderer === "headless" ? <NativeTable table={table} recovery={recovery ?? (page?.rowCount === 0 ? { kind: table.getPreFilteredRowModel().rows.length ? "no-results" : "empty" } : undefined)} showVisibility={config.settings} />
          : <DataTable table={table} label="Project work" getRowLabel={(row) => row.name} recovery={recovery}
            refreshEffect={config.refreshEffect} showSettings={config.settings}
            gallery={config.gallery ? { renderCard: renderWorkCard } : undefined}
            toolbarActions={config.toolbarActions ? <Button size="sm" variant="secondary" className="lab-restore" onPress={() => { restoreRows(); setRestored(true); }}>Restore</Button> : undefined}
            rowActions={config.details || config.rowActions ? ({ id, row, busy }) => <>
              {config.details && <Button size="sm" variant="ghost" isDisabled={busy} aria-label={`Open ${row.name}`}
                aria-haspopup="dialog" onPress={({ target }) => {
                  if (target instanceof HTMLElement) opener.current = target;
                  setOpenId(id);
                }}>Open</Button>}
              {config.rowActions && <Button size="sm" variant="ghost" isDisabled={busy} aria-label={`Replace ${id}`}
                onPress={() => replaceRow(id)}>Replace</Button>}
            </> : undefined}
            bulkActions={config.bulkActions ? ({ busy }) => (
              <Sheet.Close>
                <Button variant="secondary" isDisabled={busy} onPress={() => setReviewing(true)}>Review selected</Button>
              </Sheet.Close>
            ) : undefined} />}
        <Drawer.Backdrop ref={restoreOnExit} isOpen={!!record} onOpenChange={(open) => { if (!open) setOpenId(undefined); }}>
          <Drawer.Content placement="right">
            <Drawer.Dialog className="lab-record-drawer">
              <Drawer.CloseTrigger aria-label="Close record" autoFocus />
              <Drawer.Header><Drawer.Heading>{record?.name ?? "Record"}</Drawer.Heading></Drawer.Header>
              {record && <Drawer.Body><dl className="lab-record">
                <dt>Reference</dt><dd>{record.id}</dd><dt>Status</dt><dd>{record.status}</dd>
                <dt>Effort</dt><dd>{record.effort ?? "Not set"}</dd><dt>Due date</dt><dd>{record.due ?? "Not set"}</dd>
              </dl></Drawer.Body>}
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </I18nProvider>
    </section>
    {restored && <p role="status" className="lab-notice">Source records restored.</p>}
    <details className="lab-inspector">
      <summary>State inspector</summary>
      <div className="lab-inspector-body">
        {config.renderer === "styled" && builder?.enabled && <EditorControl builder={builder} />}
        <div className="lab-inspector-grid">
          <div><h2>Accepted query</h2><pre aria-label="Accepted query">{JSON.stringify(accepted, null, 2)}</pre></div>
          <div><h2>Last proposal {proposal && <small>{proposal.accepted ? "Accepted" : "Rejected"}</small>}</h2>
            <pre aria-label="Last proposal">{proposal ? JSON.stringify(proposal.query, null, 2) : "No changes proposed yet."}</pre></div>
          <div><h2>Displayed state</h2><pre aria-label="Displayed state">{JSON.stringify({ recovery: recovery?.kind ?? "ready", pending: recovery?.kind === "refreshing" ? recovery.pending : undefined,
            page: displayed ?? null, rows: rows.map(({ id }) => id), selected,
            visibleColumns: table.getVisibleLeafColumns().map(({ id }) => id), obsolete }, null, 2)}</pre></div>
        </div>
      </div>
    </details>
  </>;
}
