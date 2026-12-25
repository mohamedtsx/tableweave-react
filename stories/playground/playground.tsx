import { Button } from "@heroui/react";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { TableweaveQuery } from "tableweave";
import type { TablePendingTarget } from "tableweave/heroui";
import { compatibleQuery, defaults, effectiveConfig, freshQuery, serverCriteria, startingQuery } from "./config.js";
import type { Config } from "./config.js";
import { makeColumns, makeDirectory, presets, records, timeZone } from "./data.js";
import type { RecordRow } from "./data.js";
import { ClientTable, selectionFor, ServerTable } from "./table.js";
import type { Proposal } from "./table.js";

const dates = { timeZone, now: () => new Date("2026-11-09T17:00:00Z") };
type Accepted = { query: TableweaveQuery; target?: TablePendingTarget };

export function Playground({ args, restore, resetArgs }: { args: Config; restore: () => void; resetArgs: () => void }) {
  const config = effectiveConfig(args);
  const [previousArgs, setPreviousArgs] = useState(args);
  const [{ query, target }, setAccepted] = useState<Accepted>(() => ({ query: startingQuery(config) }));
  const [proposal, setProposal] = useState<Proposal>();
  const [rows, setRows] = useState(() => records[config.dataset]);
  const [epoch, setEpoch] = useState(0);
  const directoryMode = useRef(config.directory);
  useLayoutEffect(() => { directoryMode.current = config.directory; }, [config.directory]);
  const [directory] = useState(() => makeDirectory(() => directoryMode.current));
  const columns = useMemo(() => makeColumns(directory, config.customCells && config.renderer === "styled").map((column) => ({
    ...column, sortable: config.sort !== "off" && column.sortable, filter: config.filters ? column.filter : undefined,
  })), [directory, config.customCells, config.renderer, config.sort, config.filters]);
  const activePresets = useMemo(() => presets.filter(({ id }) => config.presets.includes(id)), [config.presets]);

  // Portaled menus, sheets and drawers inherit the document language and direction.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const dir = html.getAttribute("dir");
    const lang = html.getAttribute("lang");
    html.dir = config.locale === "ar-EG" ? "rtl" : "ltr";
    html.lang = config.locale === "ar-EG" ? "ar-EG" : "en";
    return () => {
      if (dir === null) html.removeAttribute("dir"); else html.dir = dir;
      if (lang === null) html.removeAttribute("lang"); else html.lang = lang;
    };
  }, [config.locale]);

  // Apply args before a child controller sees the new configuration with the old query.
  if (args !== previousArgs) {
    setPreviousArgs(args);
    const before = effectiveConfig(previousArgs);
    const presetsChanged = before.presets.length !== config.presets.length || config.presets.some((id) => !before.presets.includes(id));
    const scopeChanged = before.recovery !== config.recovery && (before.recovery === "denied" || config.recovery === "denied");
    const localChanged = (before.policy === "local") !== (config.policy === "local");
    const queryFeaturesChanged = before.filters !== config.filters || before.sort !== config.sort || before.pagination !== config.pagination || presetsChanged;
    const datasetChanged = before.dataset !== config.dataset;
    const seedChanged = before.startingSearch !== config.startingSearch;
    const resetLocal = config.policy === "local" && (localChanged || queryFeaturesChanged || datasetChanged);
    if (datasetChanged || scopeChanged) setRows(records[config.dataset]);
    if (before.mode !== config.mode || localChanged || scopeChanged || resetLocal || seedChanged) setEpoch((value) => value + 1);
    if (config.recovery === "denied" || resetLocal || seedChanged) {
      setAccepted({ query: seedChanged && config.recovery !== "denied" ? startingQuery(config) : freshQuery(config) });
      setProposal(undefined);
    } else if (queryFeaturesChanged) {
      setAccepted((previous) => ({ query: compatibleQuery(previous.query, config) }));
    }
  }

  function reset() {
    resetArgs();
    setAccepted({ query: freshQuery() });
    setRows(records[defaults.dataset]);
    setProposal(undefined);
    setEpoch((value) => value + 1);
  }

  const correctPage = useCallback((pageIndex: number) => setAccepted(({ query }) => ({
    query: { ...query, pagination: { ...query.pagination, pageIndex } },
  })), []);
  function onQuery(next: TableweaveQuery) {
    const accepted = config.policy !== "reject";
    setProposal({ query: next, accepted });
    if (accepted) {
      if (serverCriteria(query) === serverCriteria(next) && query.pagination.pageSize === next.pagination.pageSize
        && query.pagination.pageIndex === next.pagination.pageIndex) {
        setAccepted({ query: next, target });
        return;
      }
      const preset = activePresets.find(({ id }) => JSON.stringify(query.presets[id]) !== JSON.stringify(next.presets[id]));
      const nextTarget = preset ? { presetId: preset.id }
        : JSON.stringify(query.builder) !== JSON.stringify(next.builder) ? "filter"
        : JSON.stringify(query.sorting) !== JSON.stringify(next.sorting) ? "sort"
        : query.pagination.pageSize !== next.pagination.pageSize ? "page-size"
        : query.pagination.pageIndex !== next.pagination.pageIndex ? "page" : undefined;
      setAccepted({ query: next, target: nextTarget });
      if (config.recovery === "tab-refresh") restore();
    }
  }
  function replaceRow(id: string) {
    setRows((before) => before.map((row): RecordRow => row.id === id
      ? { ...row, name: row.name.endsWith(" (updated)") ? row.name.slice(0, -10) : `${row.name} (updated)` } : row));
  }
  const View = config.mode === "server" ? ServerTable : ClientTable;
  return <main className="lab" aria-label="Tableweave playground" lang="en" dir="ltr">
    {config.recovery === "denied" ? <section className="lab-scope"><p role="alert">Project work access ended. No rows or page facts are retained.</p>
      <Button size="sm" variant="secondary" onPress={restore}>Restore table access</Button></section>
      : <View key={epoch} config={config} options={{ columns, selectable: selectionFor(config.selection), presets: activePresets, multiSort: config.sort === "multi", dates }}
        rows={rows} query={query} target={target} proposal={proposal} onQuery={onQuery} correctPage={correctPage} restore={restore}
        replaceRow={replaceRow} restoreRows={() => setRows(records[config.dataset])} />}
    <footer className="lab-footer">
      {config.mode === "server" && <p>Browser simulation · {config.recovery !== "ready" ? "Showing the selected results state."
        : config.responses === "immediate" ? "Responses are immediate." : "Responses take five seconds."}</p>}
      <Button size="sm" variant="secondary" onPress={reset}>Reset playground</Button>
    </footer>
  </main>;
}
