import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { StrictMode, useCallback, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { useTableweave } from "tableweave";
import type { TableweaveColumn, TableweavePreset, TableweaveQuery } from "tableweave";
import { DataTable } from "tableweave/heroui";
import { LocaleDemo } from "../locale.js";
import { columns } from "../project-work.js";
import { fetchAssignees, setDemoScope, toWorkRequest } from "./api.js";
import { assigneeOperators, effortOperators, sortFields } from "./contract.js";
import type { Scope, ServerWork } from "./contract.js";
import { scopeKey, useWorkPage } from "./page.js";
import "../styles.css";

const initialQuery: TableweaveQuery = { builder: { join: "all", rules: [] }, presets: {}, sorting: [], pagination: { pageIndex: 0, pageSize: 10 } };
const sortable = new Set<string>(sortFields);
const presets: TableweavePreset<ServerWork>[] = [{ kind: "search", id: "search", label: "Search project work", fields: ["name"] }];

function WorkTable({ generation, onLost }: { generation: number; onLost: (generation: number) => void }) {
  const [query, setQuery] = useState(initialQuery);
  const [invalid, setInvalid] = useState(false);
  function acceptQuery(next: TableweaveQuery) {
    const valid = toWorkRequest(next) !== undefined;
    setInvalid(!valid);
    if (valid) setQuery(next);
  }

  const onDenied = useCallback(() => onLost(generation), [onLost, generation]);
  const { page, recovery } = useWorkPage(generation, query, setQuery, onDenied);
  const serverColumns = useMemo<TableweaveColumn<ServerWork>[]>(() => [
    ...columns.map((column) => ({ ...column, sortable: sortable.has(column.id) })),
    { id: "effort", header: "Effort", accessor: (row) => row.effort, filter: { kind: "number", operators: effortOperators } },
    { id: "assignee", header: "Assignee", accessor: (row) => row.assignee,
      cell: (row) => row.assignee === "ada" ? "Ada" : row.assignee === "grace" ? "Grace" : "—",
      filter: { kind: "entity", operators: assigneeOperators, choices: {
        load: ({ search, signal }) => fetchAssignees(search, signal, onDenied),
      } } },
  ], [onDenied]);
  const table = useTableweave({ columns: serverColumns, selectable: true, multiSort: true, presets,
    query, onQueryChange: acceptQuery, server: { page } });

  return <>
    {invalid && <p role="alert">Use at most 20 distinct rules and a search of up to 100 characters.</p>}
    <DataTable table={table} label="Server Project Work" showSettings recovery={recovery}
      details={{ title: (row) => row.name, render: ({ row }) => <p>Reference: {row.id}</p> }} />
  </>;
}

type Access = "ready" | "switching" | "denied" | "error";

function ServerDemo() {
  const client = useQueryClient();
  const generation = useRef(0);
  const [access, setAccess] = useState<Access>("ready");
  const leave = useCallback((previous: number, next: Access) => {
    if (previous !== generation.current) return false;
    generation.current++;
    setAccess(next);
    client.removeQueries({ queryKey: scopeKey(previous) });
    return true;
  }, [client]);
  const onLost = useCallback((previous: number) => { leave(previous, "denied"); }, [leave]);

  async function changeScope(scope: Scope) {
    if (access === "switching" || !leave(generation.current, "switching")) return;
    try {
      await setDemoScope(scope);
      setAccess(scope === "denied" ? "denied" : "ready");
    } catch {
      setAccess("error");
    }
  }

  return <main className="mx-auto max-w-5xl space-y-4 px-4 py-12">
    <header className="space-y-1">
      <h1 className="text-xl font-semibold">Project Work · Server paging</h1>
      <p className="text-sm text-muted">Search, filter or sort the full dataset. The server returns one page and its total.</p>
    </header>
    <fieldset disabled={access === "switching"} className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      <legend className="mb-1 text-muted">Demo scope</legend>
      <button type="button" className="underline" onClick={() => { void changeScope("work"); }}>Restore Project Work</button>
      <button type="button" className="underline" onClick={() => { void changeScope("empty"); }}>Use empty dataset</button>
      <button type="button" className="underline" onClick={() => { void changeScope("denied"); }}>Revoke demo access</button>
    </fieldset>
    {access === "ready" ? <WorkTable key={generation.current} generation={generation.current} onLost={onLost} />
      : access === "switching" ? <p role="status">Changing demo scope…</p>
      : <p role="alert">{access === "denied" ? "Project Work access ended." : "Could not change the demo scope."}</p>}
    <a className="text-sm underline" href="/">Client-side Project Work</a>
  </main>;
}

const client = new QueryClient();
createRoot(document.getElementById("root")!).render(<StrictMode>
  <QueryClientProvider client={client}><LocaleDemo><ServerDemo /></LocaleDemo></QueryClientProvider>
</StrictMode>);
