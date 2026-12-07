import { Button, Chip } from "@heroui/react";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { useTableweave } from "tableweave";
import { DataTable } from "tableweave/heroui";
import type { TableRecovery } from "tableweave/heroui";
import { columns, work } from "./project-work.js";
import type { Work } from "./project-work.js";
import "./styles.css";

const styledColumns = columns.map((column) => column.id === "status" ? {
  ...column,
  sortable: true,
  cell: (row: Work) => <Chip color="success" size="sm" variant="soft">{row.status}</Chip>,
} : { ...column, sortable: column.id !== "updated", filter: column.id === "updated" ? undefined : "text" as const });
const getRowLabel = (row: Work) => row.name;
const canSelect = (row: Work) => row.id !== "TW-012";
const demoRows = [...work, ...Array.from({ length: 125 }, (_, index): Work => ({
  id: `TW-${String(index + 4).padStart(3, "0")}`,
  name: `Project task ${index + 4}`,
  status: "Ready",
  updated: "Nov 29, 2026",
}))];
const emptyRows: Work[] = [];

function ProjectWork() {
  const [rows, setRows] = useState(demoRows);
  const [multiSort, setMultiSort] = useState(false);
  const [scenario, setScenario] = useState("ready");
  const [notice, setNotice] = useState("");
  const restore = () => setScenario("ready");
  const action = (label: string) => ({ label, onPress: restore });
  const scenarios: Record<string, TableRecovery> = {
    loading: { kind: "loading" },
    error: { kind: "error", action: action("Retry") },
    "refreshing": { kind: "refreshing" },
    "refresh-error": { kind: "refresh-error", obsolete: true, action: action("Retry update") },
    empty: { kind: "empty" },
    "no-results": { kind: "no-results", action: action("Clear demo criteria") },
  };
  const table = useTableweave({ rows: scenario === "empty" || scenario === "no-results" ? emptyRows : rows, columns: styledColumns, selectable: canSelect, initialPageSize: 10, multiSort });

  return (
    <main className="mx-auto max-w-5xl space-y-4 px-4 py-12">
      <h1 className="text-xl font-semibold">Project Work</h1>
      <DataTable table={table} label="Project Work" getRowLabel={getRowLabel} showSettings recovery={scenarios[scenario]}
        details={{ title: (row) => row.name, render: ({ row }) => <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 pt-4">
          <dt>Reference</dt><dd>{row.id}</dd><dt>Status</dt><dd>{row.status}</dd><dt>Updated</dt><dd>{row.updated}</dd>
        </dl> }}
        bulkActions={({ ids, busy }) => <Button size="sm" variant="secondary" isDisabled={busy}
          onPress={() => setNotice(`Selected work: ${ids.join(", ")}`)}>Review selected</Button>} />
      {notice && <p role="status" className="text-sm wrap-anywhere">{notice}</p>}
      <section aria-label="Playground demo controls" className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onPress={() => setRows((current) => current.map((row) => (
          row.id === "TW-001" ? { ...row, name: row.name === "Design review" ? "Design review updated" : "Design review" } : row
        )))}>
          Replace first row
        </Button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={multiSort} onChange={(event) => {
            if (!event.currentTarget.checked) table.setSorting(table.getState().sorting.slice(0, 1));
            setMultiSort(event.currentTarget.checked);
          }} /> Enable multi-sort
        </label>
        <label className="flex items-center gap-2 text-sm">
          Recovery scenario
          <select value={scenario} onChange={(event) => setScenario(event.currentTarget.value)}>
            <option value="ready">Ready</option>
            <option value="loading">Initial loading</option>
            <option value="error">Initial error</option>
            <option value="refreshing">Same-query refresh</option>
            <option value="refresh-error">Obsolete results after refresh error</option>
            <option value="empty">Empty dataset</option>
            <option value="no-results">No matching records</option>
          </select>
        </label>
      </section>
      <div className="flex gap-4"><a className="text-sm underline" href="/headless.html">Headless example</a>
        <a className="text-sm underline" href="/filters.html">Filter playground</a>
        <a className="text-sm underline" href="/inventory.html">Inventory example</a>
        <a className="text-sm underline" href="/server.html">Server paging example</a></div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><ProjectWork /></StrictMode>);
