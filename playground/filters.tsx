import { Input } from "@heroui/react";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { useTableweave } from "tableweave";
import type { ChoiceSource, TableweaveColumn, TableweavePreset, TableweaveQuery } from "tableweave";
import { DataTable } from "tableweave/heroui";
import { LocaleDemo } from "./locale.js";
import "./styles.css";

const teams = [{ id: "design", label: "Design" }, { id: "operations", label: "Operations" }, { id: "research", label: "Research" }];
const regions = [{ id: "north", label: "North" }, { id: "south", label: "South" }];
const people = [{ id: "alex", label: "Alex Morgan" }, { id: "sam", label: "Sam Lee" }, { id: "nora", label: "Nora Omar" }];
let failed = false;
const directory: ChoiceSource = {
  items: people,
  async load({ search, cursor }) {
    // Intentional out-of-order demo responses; the picker rejects stale results.
    await new Promise((resolve) => setTimeout(resolve, search === "a" ? 550 : 120));
    if (search.toLowerCase() === "retry" && !failed) { failed = true; throw new Error("Demo option failure"); }
    const matches = people.filter(({ label }) => search === "retry" || label.toLowerCase().includes(search.toLowerCase()));
    const offset = cursor === undefined ? 0 : Number(cursor);
    return { items: matches.slice(offset, offset + 2), nextCursor: offset + 2 < matches.length ? String(offset + 2) : undefined };
  },
};

const rows = [
  { reference: "TW-101", name: "Design review", notes: "Desktop review", status: "ready", amount: 0, team: "design", tags: ["design", "operations"], urgent: false, due: "2026-11-01", updated: "2026-11-02T04:59:59Z", assignee: "alex", region: "north", planned: "2026-11-08", window: "2026-11-04", code: "DR-12" },
  { reference: "TW-102", name: "Operations handoff", notes: "New flow", status: "ready", amount: 350, team: "operations", tags: ["operations"], urgent: true, due: "2026-11-05", updated: "2026-11-02T05:00:00Z", assignee: "sam", region: "south", planned: "2026-11-09", window: "2026-11-05", code: "OP-23" },
  { reference: "TW-103", name: "Research brief", notes: "Desktop findings", status: "archived", amount: 600, team: "research", tags: ["research"], urgent: false, due: "2026-11-08", updated: "2026-11-08T14:00:00Z", assignee: "nora", region: "north", planned: "2026-11-09", window: "2026-11-12", code: "RB-34" },
  { reference: "TW-104", name: "Release checklist", notes: "Mobile and web", status: "ready", amount: 120, team: "design", tags: [], urgent: true, due: "2026-11-09", updated: "2026-11-10T02:00:00Z", assignee: "alex", region: "south", planned: "2026-11-08", window: "2026-11-05", code: "RC-45" },
];
type Work = typeof rows[number];
const columns: TableweaveColumn<Work>[] = [
  { id: "reference", header: "Reference", accessor: (row) => row.reference, sortable: true, filter: "text" },
  { id: "name", header: "Name", accessor: (row) => row.name, sortable: true, filter: "text" },
  { id: "amount", header: "Amount", accessor: (row) => row.amount, sortable: true, filter: "number" },
  { id: "team", header: "Team", accessor: (row) => row.team, filter: { kind: "choice", choices: { items: teams } } },
  { id: "tags", header: "Tags", accessor: (row) => row.tags, filter: { kind: "collection", choices: { items: teams } } },
  { id: "urgent", header: "Urgent", accessor: (row) => row.urgent, filter: "boolean" },
  { id: "due", header: "Due date", accessor: (row) => row.due, filter: "date" },
  { id: "updated", header: "Updated", accessor: (row) => row.updated, filter: "date-time" },
  { id: "assignee", header: "Assignee", accessor: (row) => row.assignee, filter: { kind: "entity", choices: directory } },
  { id: "code", header: "Code", accessor: (row) => row.code, filter: { kind: "custom", customOperators: [{
    id: "prefix", label: "matches code prefix", editor: "custom",
    normalize: (value) => typeof value === "string" && /^[a-z]{2}$/i.test(value) ? value.toUpperCase() : undefined,
    test: (value, prefix) => typeof value === "string" && typeof prefix === "string" && value.startsWith(prefix),
    render: ({ value, onChange }) => <Input aria-label="Code prefix" autoFocus variant="secondary" placeholder="Two letters"
      value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.currentTarget.value)} />,
  }] } },
  { id: "notes", header: "Notes", accessor: (row) => row.notes, filter: "text" },
  { id: "status", header: "Status", accessor: (row) => row.status, filter: "choice" },
  { id: "region", header: "Region", accessor: (row) => row.region, filter: "choice" },
  { id: "planned", header: "Planned", accessor: (row) => row.planned, filter: "date" },
  { id: "window", header: "Window", accessor: (row) => row.window, filter: "date" },
];
const getRowId = (row: Work) => row.reference;
const dates = { timeZone: "America/New_York", now: () => new Date("2026-11-09T17:00:00Z") };
const presets: TableweavePreset<Work>[] = [
  { id: "status", label: "Status", kind: "tabs", field: "status", defaultValue: "all", options: [
    { id: "all", label: "All" }, { id: "ready", label: "Ready", values: ["ready"] }, { id: "archived", label: "Archived", values: ["archived"] },
  ] },
  { id: "search", label: "Search records", kind: "search", fields: ["name", "notes"] },
  { id: "region", label: "Region", kind: "select", field: "region", choices: { items: regions } },
  { id: "tags", label: "Work tags", kind: "multi-select", field: "tags", choices: { items: teams } },
  { id: "planned", label: "Planned day", kind: "date", field: "planned", shortcuts: [{ id: "nov8", label: "November 8", value: "2026-11-08" }] },
  { id: "window", label: "Work window", kind: "date-range", field: "window", shortcuts: [{ id: "nov1-5", label: "November 1–5", value: ["2026-11-01", "2026-11-05"] }] },
];

function FiltersDemo() {
  const [query, setQuery] = useState<TableweaveQuery>({ builder: { join: "all", rules: [] }, presets: { status: "all" }, sorting: [], pagination: { pageIndex: 0, pageSize: 2 } });
  const [accept, setAccept] = useState(true);
  const table = useTableweave({ rows, columns, getRowId, presets, dates, query, onQueryChange: (next) => { if (accept) setQuery(next); }, selectable: true, initialPageSize: 2 });
  return <main className="mx-auto max-w-6xl space-y-4 px-4 py-12">
    <h1 className="text-xl font-semibold">Project Work · Filters</h1>
    <DataTable label="Filter playground" table={table} showSettings />
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={accept} onChange={(event) => setAccept(event.currentTarget.checked)} />Accept proposed query changes</label>
    <a className="text-sm underline" href="/">Project Work overview</a>
  </main>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><LocaleDemo><FiltersDemo /></LocaleDemo></StrictMode>);
