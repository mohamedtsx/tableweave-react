import { Button } from "@heroui/react";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { TableweaveQuery } from "tableweave";
import { compatibleQuery, defaults, freshQuery } from "./config.js";
import type { Config } from "./config.js";
import { Controls } from "./controls.js";
import { makeColumns, makeDirectory, presets, records, timeZone } from "./data.js";
import type { RecordRow } from "./data.js";
import { ClientTable, selectionFor, ServerTable } from "./table.js";
import type { Proposal } from "./table.js";

const dates = { timeZone, now: () => new Date("2026-11-09T17:00:00Z") };

export function Playground() {
  const [config, setConfig] = useState(defaults);
  const [query, setQuery] = useState(() => freshQuery());
  const [proposal, setProposal] = useState<Proposal>();
  const [rows, setRows] = useState(records.full);
  const [epoch, setEpoch] = useState(0);
  const directoryMode = useRef(config.directory);
  useLayoutEffect(() => { directoryMode.current = config.directory; }, [config.directory]);
  const [directory] = useState(() => makeDirectory(() => directoryMode.current));
  const columns = useMemo(() => makeColumns(directory, config.customCells && config.renderer === "styled").map((column) => ({
    ...column, sortable: config.sort !== "off" && column.sortable, filter: config.filters ? column.filter : undefined,
  })), [directory, config.customCells, config.renderer, config.sort, config.filters]);
  const activePresets = useMemo(() => presets.filter(({ id }) => config.presets.includes(id)), [config.presets]);

  // Portaled HeroUI menus and the details drawer also need document direction.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const dir = html.getAttribute("dir");
    html.dir = config.locale === "ar-EG" ? "rtl" : "ltr";
    return () => { if (dir === null) html.removeAttribute("dir"); else html.dir = dir; };
  }, [config.locale]);

  function update(patch: Partial<Config>) {
    const next = { ...config, ...patch };
    if (next.mode === "server") {
      if (next.policy === "local") next.policy = "accept";
      next.pagination = true;
    }
    const localConfigChanged = next.policy === "local" && (config.filters !== next.filters || config.sort !== next.sort
      || config.pagination !== next.pagination || config.presets !== next.presets || config.dataset !== next.dataset);
    if (next.dataset !== config.dataset || next.recovery === "denied" || config.recovery === "denied") {
      setRows(records[next.dataset]);
    }
    if (next.mode !== config.mode || next.policy !== config.policy && (next.policy === "local" || config.policy === "local")
      || next.recovery === "denied" || config.recovery === "denied" || localConfigChanged) {
      setEpoch((value) => value + 1);
    }
    if (next.recovery === "denied" || localConfigChanged || next.policy === "local" && next.policy !== config.policy) {
      setQuery(freshQuery(next));
      setProposal(undefined);
    } else {
      setQuery((before) => compatibleQuery(before, next));
    }
    setConfig(next);
  }

  function reset(mode: Config["mode"]) {
    const next = { ...defaults, mode };
    setConfig(next); setQuery(freshQuery(next)); setRows(records[next.dataset]); setProposal(undefined); setEpoch((value) => value + 1);
  }

  const restore = () => update({ recovery: "ready" });
  const correctPage = useCallback((pageIndex: number) => setQuery((before) => ({ ...before, pagination: { ...before.pagination, pageIndex } })), []);
  function onQuery(next: TableweaveQuery) {
    const accepted = config.policy !== "reject";
    const changedPreset = activePresets.find(({ id }) => JSON.stringify(query.presets[id]) !== JSON.stringify(next.presets[id]));
    const pending = changedPreset?.kind === "tabs" ? "body" : changedPreset ? { presetId: changedPreset.id }
      : JSON.stringify(query.builder) !== JSON.stringify(next.builder) || JSON.stringify(query.sorting) !== JSON.stringify(next.sorting) ? "query" : undefined;
    setProposal({ query: next, accepted, pending });
    if (accepted) setQuery(next);
  }
  function changeRow(id: string, action: "replace" | "remove") {
    setRows((before) => action === "remove" ? before.filter((row) => row.id !== id) : before.map((row): RecordRow => row.id === id
      ? { ...row, name: row.name.endsWith(" (updated)") ? row.name.slice(0, -10) : `${row.name} (updated)` } : row));
  }
  function clearQuery() {
    setQuery(freshQuery(config)); setProposal(undefined);
    if (config.policy === "local") setEpoch((value) => value + 1);
  }
  function noMatches() {
    update({ policy: "accept", recovery: "ready", dataset: rows.length ? config.dataset : "full",
      presets: config.presets.includes("search") ? config.presets : [...config.presets, "search"] });
    const base = freshQuery(config);
    setQuery({ ...base, presets: { ...base.presets, search: "unmatched-work-item" } });
  }

  const View = config.mode === "server" ? ServerTable : ClientTable;
  return <main className="lab" lang="en" dir="ltr">
    <header className="lab-header">
      <div><p className="lab-eyebrow">Tableweave / Storybook</p><h1>Tableweave Playground</h1>
        <p>Configure one live table, combine features, and inspect what the app accepts.</p></div>
      <Button size="sm" variant="secondary" onPress={() => reset(defaults.mode)}>Reset playground</Button>
    </header>
    <div className="lab-layout">
      <Controls config={config} update={update} clearQuery={clearQuery} restore={restore} jumpToNoMatches={noMatches} />
      <div className="lab-workbench">
        <section className="lab-stage" aria-label="Preview controls">
          <div className="lab-stage-title"><h2>Project work</h2><span>{config.mode === "server" ? "Server simulation" : "Client data"}</span></div>
          <p>{config.mode === "server" ? "Each simulated request takes five seconds. Try search, a preset, a tab, Filters, Sort, or the pager to compare loading states."
            : "Interact with the table itself to open editors and overlays. The controls change its configuration without switching stories."}</p>
          <div className="lab-inline" role="group" aria-label="Quick scenarios">
            <Button size="sm" variant="secondary" onPress={() => reset("server")}>Server example</Button>
            <Button size="sm" variant="secondary" onPress={() => update({ sort: "multi" })}>Enable multi-sort</Button>
            <Button size="sm" variant="secondary" onPress={noMatches}>No matches</Button>
            <Button size="sm" variant="secondary" onPress={() => update({ dataset: "empty", recovery: "ready" })}>Empty dataset</Button>
            <Button size="sm" variant="secondary" onPress={() => update({ mode: "server", recovery: "obsolete" })}>Hold a server page</Button>
          </div>
        </section>
        {config.recovery === "denied" ? <section className="lab-scope"><p role="alert">Project work access ended. No rows or page facts are retained.</p>
          <Button size="sm" variant="secondary" onPress={restore}>Restore table access</Button></section>
          : <View key={epoch} config={config} options={{ columns, selectable: selectionFor(config.selection), presets: activePresets, multiSort: config.sort === "multi", dates }}
            rows={rows} query={query} proposal={proposal} onQuery={onQuery} correctPage={correctPage} restore={restore}
            changeRow={changeRow} restoreRows={() => setRows(records[config.dataset])} />}
      </div>
    </div>
  </main>;
}
