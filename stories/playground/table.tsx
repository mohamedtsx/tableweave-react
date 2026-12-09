import { Button, I18nProvider } from "@heroui/react";
import { flexRender } from "@tanstack/react-table";
import type { Row, Table } from "@tanstack/react-table";
import { useLayoutEffect, useState } from "react";
import { getTableweaveBuilder, getTableweavePage, useTableweave } from "tableweave";
import type { TableweaveOptions, TableweavePage, TableweaveQuery } from "tableweave";
import { DataTable } from "tableweave/heroui";
import type { TableRecovery } from "tableweave/heroui";
import type { Config } from "./config.js";
import { Select } from "./controls.js";
import { canSelect, hiddenColumns } from "./data.js";
import type { RecordRow } from "./data.js";
import { EditorControl } from "./editors.js";

type Options = Pick<TableweaveOptions<RecordRow>, "columns" | "selectable" | "presets" | "multiSort" | "dates">;
type Pending = Extract<TableRecovery, { kind: "refreshing" }>["pending"];
export type Proposal = { query: TableweaveQuery; accepted: boolean; pending?: "body" | Pending };
interface Props {
  config: Config; options: Options; rows: RecordRow[]; query: TableweaveQuery; proposal?: Proposal;
  onQuery: (query: TableweaveQuery) => void; correctPage: (pageIndex: number) => void; restore: () => void;
  changeRow: (id: string, action: "replace" | "remove") => void; restoreRows: () => void;
}

export const selectionFor = (value: Config["selection"]) => value === "eligible" ? canSelect : value === "none" ? () => false : value === "all";

const retains = (state: Config["recovery"]) => state === "refreshing" || state === "refresh-error" || state === "obsolete" || state === "obsolete-error";
const hidesRows = (state?: TableRecovery) => Boolean(state && state.kind !== "refreshing" && state.kind !== "refresh-error");
const responseDelay = 5_000;

function fixturePage(matching: Row<RecordRow>[], pageIndex: number, pageSize: number): TableweavePage<RecordRow> {
  const index = Math.min(pageIndex, Math.max(0, Math.ceil(matching.length / pageSize) - 1));
  return { rows: matching.slice(index * pageSize, (index + 1) * pageSize).map(({ original }) => original),
    rowCount: matching.length, pagination: { pageIndex: index, pageSize } };
}

export function ClientTable(props: Props) {
  const { config, options, rows, query, onQuery, correctPage } = props;
  const table = useTableweave({ ...options, rows, query: config.policy === "local" ? undefined : query,
    initialPageSize: config.pagination ? query.pagination.pageSize : undefined, onQueryChange: onQuery });
  const last = Math.max(0, table.getPageCount() - 1);
  useLayoutEffect(() => {
    if (config.pagination && config.policy !== "local" && query.pagination.pageIndex > last) correctPage(last);
  }, [config.pagination, config.policy, query.pagination.pageIndex, last, correctPage]);
  return <Preview {...props} table={table} />;
}

export function ServerTable(props: Props) {
  const { options, rows, query, config, onQuery, correctPage, proposal, restore } = props;
  const source = useTableweave({ ...options, selectable: false, rows, query });
  const matching = source.getRowModel().rows;
  const { pageSize, pageIndex } = query.pagination;
  const criteria = JSON.stringify({ sorting: query.sorting, presets: query.presets,
    builder: { join: query.builder.join, rules: query.builder.rules.map(({ id: _id, ...rule }) => rule) } });
  const [attempt, setAttempt] = useState(0);
  // Manual hold can start with a seeded prior response; normal requests never do.
  const [response, setResponse] = useState(() => retains(config.recovery)
    ? { sourceRows: rows, criteria, attempt: 0, page: fixturePage(matching, pageIndex, pageSize) } : undefined);
  const current = response?.sourceRows === rows && response.criteria === criteria
    && response.page.pagination.pageIndex === pageIndex && response.page.pagination.pageSize === pageSize;
  const ready = current && response.attempt === attempt;
  useLayoutEffect(() => {
    if (config.recovery !== "ready" || ready) return;
    const timer = window.setTimeout(() => {
      const page = fixturePage(matching, pageIndex, pageSize);
      setResponse({ sourceRows: rows, criteria, attempt, page });
      if (page.pagination.pageIndex !== pageIndex) correctPage(page.pagination.pageIndex);
    }, responseDelay);
    return () => window.clearTimeout(timer);
  }, [config.recovery, ready, matching, rows, criteria, attempt, pageIndex, pageSize, correctPage]);

  const pending = config.recovery === "ready" && !current && proposal?.accepted && proposal.query === query ? proposal.pending : undefined;
  const recovery = config.recovery === "ready" && !ready
    ? (!response || pending === "body" ? "loading" : current ? "refreshing" : "obsolete")
    : retains(config.recovery) && !response ? (config.recovery.endsWith("-error") ? "error" : "loading") : config.recovery;
  const page = recovery === "ready" || retains(recovery) ? response?.page : undefined;
  const table = useTableweave({ ...options, query, onQueryChange: onQuery, server: { page } });
  const empty = page?.rowCount === 0 && recovery === "ready" ? (rows.length ? "no-results" : "empty") : undefined;
  return <Preview {...props} table={table} recoveryState={recovery} pending={pending === "body" ? undefined : pending}
    automaticallyObsolete={!current} empty={empty} restore={() => {
      if (recovery === "error") setResponse(undefined);
      setAttempt((value) => value + 1);
      restore();
    }} />;
}

function recoveryFor(state: Config["recovery"], obsolete: boolean, restore: () => void, pending?: Pending): TableRecovery | undefined {
  switch (state) {
    case "loading": return { kind: "loading" };
    case "error": return { kind: "error", action: { label: "Retry", onPress: restore } };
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
        {group.headers.map((header) => <th scope="col" key={header.id}>{header.column.getCanSort() ? <button type="button" onClick={() => header.column.toggleSorting()}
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

function Preview({ table, config, query, proposal, restore, changeRow, restoreRows, recoveryState = config.recovery, pending, automaticallyObsolete = false, empty }: Props & {
  table: Table<RecordRow>; recoveryState?: Config["recovery"]; pending?: Pending; automaticallyObsolete?: boolean; empty?: "empty" | "no-results";
}) {
  const [notice, setNotice] = useState("");
  useLayoutEffect(() => {
    table.setColumnVisibility(Object.fromEntries(hiddenColumns.map((id) => [id, false])));
  }, [table]);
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
  const builder = getTableweaveBuilder(table);
  const accepted: TableweaveQuery = { builder: builder?.query ?? query.builder, presets: builder?.values ?? {}, sorting: table.getState().sorting, pagination: table.getState().pagination };
  const eligible = rows.find((row) => row.getCanSelect());
  const obsolete = Boolean(recovery && "obsolete" in recovery && recovery.obsolete);
  return <>
    <details className="lab-inspector">
      <summary>State inspector <span>{rows.length} shown · {selected.length} selected</span></summary>
      <div className="lab-inspector-body">
        <div className="lab-inline">
          <Button size="sm" variant="secondary" isDisabled={!eligible || obsolete} onPress={() => eligible?.toggleSelected(true)}>Select first eligible</Button>
          <Button size="sm" variant="secondary" isDisabled={!selected.length} onPress={() => table.resetRowSelection(true)}>Clear selection</Button>
          {config.pagination && <Select label="Requested page size" value={String(accepted.pagination.pageSize)}
            options={["10", "25", "50", "100"].map((size) => [size, size] as const)} onChange={(size) => table.setPageSize(Number(size))} />}
          {builder?.enabled && <EditorControl builder={builder} />}
        </div>
        <div className="lab-inspector-grid">
          <div><h3>Accepted query</h3><pre aria-label="Accepted query">{JSON.stringify(accepted, null, 2)}</pre></div>
          <div><h3>Last proposal {proposal && <small>{proposal.accepted ? "Accepted" : "Rejected"}</small>}</h3>
            <pre aria-label="Last proposal">{proposal ? JSON.stringify(proposal.query, null, 2) : "No changes proposed yet."}</pre></div>
          <div><h3>Displayed state</h3><pre aria-label="Displayed state">{JSON.stringify({ page: displayed ?? null, rows: rows.map(({ id }) => id), selected,
            visibleColumns: table.getVisibleLeafColumns().map(({ id }) => id), obsolete }, null, 2)}</pre></div>
        </div>
      </div>
    </details>
    <section className="lab-preview" aria-label="Live table" dir={config.locale === "ar-EG" ? "rtl" : "ltr"}>
      <I18nProvider locale={config.locale}>
        {config.renderer === "headless" ? <NativeTable table={table} recovery={recovery ?? (page?.rowCount === 0 ? { kind: table.getPreFilteredRowModel().rows.length ? "no-results" : "empty" } : undefined)} showVisibility={config.settings} />
          : <DataTable table={table} label="Project work" getRowLabel={(row) => row.name} recovery={recovery} showSettings={config.settings}
            toolbarActions={config.toolbarActions ? <Button size="sm" variant="secondary" onPress={() => { restoreRows(); setNotice("Source records restored."); }}>Restore records</Button> : undefined}
            rowActions={config.rowActions ? ({ row, busy }) => <Button size="sm" variant="ghost" isDisabled={busy} aria-label={`Replace ${row.id}`}
              onPress={() => changeRow(row.id, "replace")}>Replace</Button> : undefined}
            bulkActions={config.bulkActions ? ({ ids, rows: loaded, busy, clear }) => <>
              <Button size="sm" variant="secondary" isDisabled={busy} onPress={() => setNotice(`${ids.length} selected · ${loaded.length} currently loaded.`)}>Review selected</Button>
              <Button size="sm" variant="ghost" onPress={clear}>Clear</Button>
            </> : undefined}
            details={config.details ? { title: (row) => row.name, render: ({ row }) => <dl className="lab-record">
              <dt>Reference</dt><dd>{row.id}</dd><dt>Status</dt><dd>{row.status}</dd><dt>Effort</dt><dd>{row.effort ?? "Not set"}</dd><dt>Due date</dt><dd>{row.due ?? "Not set"}</dd>
            </dl>, actions: ({ row, busy }) => <>
              <Button size="sm" variant="secondary" isDisabled={busy} onPress={() => changeRow(row.id, "replace")}>Replace record</Button>
              <Button size="sm" variant="danger" isDisabled={busy} onPress={() => changeRow(row.id, "remove")}>Remove record</Button>
            </> } : undefined} />}
      </I18nProvider>
    </section>
    {notice && <p role="status" className="lab-notice">{notice}</p>}
  </>;
}
