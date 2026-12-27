import { Chip, Input, useLocale } from "@heroui/react";
import { formatDate, formatTimestamp } from "tableweave";
import type { ChoiceSource, TableweaveColumn, TableweavePreset } from "tableweave";
import type { CardContext } from "tableweave/heroui";

const states = ["Ready", "In progress", "Blocked"] as const;
const teams = [{ id: "design", label: "Design" }, { id: "platform", label: "Platform" }, { id: "operations", label: "Operations" }];
const regions = [{ id: "north", label: "North" }, { id: "south", label: "South" }];
const people = ["Aisha Khan", "Alex Morgan", "Grace Lee", "Noor Omar", "Sam Chen", "Sofia Costa"].map((label, i) => ({ id: `person-${i}`, label }));
const titles = ["Design review", "Documentation update", "Release checklist", "Permissions audit", "Customer onboarding", "Keyboard navigation", "Data migration", "Usage reporting", "API examples", "Archive cleanup", "Billing handoff", "Search improvements"];
const phases = ["", " · Follow-up", " · Verification", " · Rollout"];
const day = (index: number) => `2026-11-${String(1 + index % 20).padStart(2, "0")}`;
export const timeZone = "America/New_York";

function DateCell({ value, timestamp = false }: { value?: string; timestamp?: boolean }) {
  const { locale } = useLocale();
  const displayLocale = new Intl.Locale(locale, { numberingSystem: "latn" }).toString();
  return (timestamp ? formatTimestamp(value, { locale: displayLocale, timeZone }) : formatDate(value, displayLocale)) ?? "—";
}

export type RecordRow = {
  id: string; name: string; status: typeof states[number]; effort?: number; team: string;
  urgent: boolean; due?: string; updated: string; assignee?: string; tags: string[];
  region: string; planned: string; window: string; code: string;
};

export const datasets = ["full", "compact", "edge", "empty"] as const;
export type Dataset = typeof datasets[number];
const full: RecordRow[] = Array.from({ length: 48 }, (_, index) => ({
  id: `TW-${String(index + 1).padStart(3, "0")}`,
  name: titles[index % titles.length] + phases[Math.floor(index / titles.length)],
  status: states[index % states.length], effort: [0, 2, 3, 5, 8, 13][index % 6],
  team: teams[Math.floor(index / 2) % teams.length].id, urgent: index % 4 === 1,
  due: day(index), updated: ["2026-11-02T04:59:59Z", "2026-11-02T05:00:00Z"][index] ?? `${day(index)}T18:00:00Z`,
  assignee: people[index % people.length].id, tags: [teams[index % teams.length].id],
  region: regions[index % regions.length].id, planned: day(index + 2), window: day(index + 1), code: `${index % 2 ? "OP" : "DE"}-${100 + index}`,
}));
const edge = full.slice(0, 9).map((row, index) => index % 2 ? { ...row, effort: undefined, due: undefined, assignee: undefined, tags: [] } : row);
export const records: Record<Dataset, RecordRow[]> = { full, compact: full.slice(0, 6), edge, empty: [] };
export const canSelect = (row: RecordRow) => row.status !== "Blocked";

function Status({ status }: Pick<RecordRow, "status">) {
  return <Chip className="lab-status-chip" size="sm" variant="soft"
    color={status === "Blocked" ? "warning" : status === "Ready" ? "success" : "accent"}>{status}</Chip>;
}

export function renderWorkCard({ row, selection, actions, selected, busy }: CardContext<RecordRow>) {
  const assignee = people.find(({ id }) => id === row.assignee)?.label;
  return (
    <article className="lab-work-card" data-selected={selected || undefined}>
      <header className="lab-inline">
        {selection}
        <span className="lab-work-reference"><bdi>{row.id}</bdi></span>
        <Status status={row.status} />
      </header>
      <div className="lab-work-content" data-busy={busy || undefined}>
        <h3><bdi>{row.name}</bdi></h3>
        <p><bdi>
          {assignee ?? "Unassigned"} · {row.due ? <>Due <bdo dir="ltr"><DateCell value={row.due} /></bdo></> : "No due date"}
        </bdi></p>
      </div>
      {actions}
    </article>
  );
}

export const directoryModes = ["normal", "slow", "fail", "empty", "race"] as const;
export type DirectoryMode = typeof directoryModes[number];
export function makeDirectory(readMode: () => DirectoryMode): ChoiceSource {
  return {
    async load({ search, cursor, signal }) {
      const mode = readMode();
      const duration = mode === "slow" ? 1200 : mode === "race" && search.length < 2 ? 900 : 140;
      await new Promise<void>((resolve) => setTimeout(resolve, duration));
      // Race mode deliberately ignores aborts to exercise the picker's stale-result protection.
      if (mode !== "race") signal.throwIfAborted();
      if (mode === "fail") throw new Error("Synthetic directory failure");
      const matches = mode === "empty" ? [] : people.filter(({ label }) => label.toLowerCase().includes(search.toLowerCase()));
      const offset = Number(cursor ?? 0);
      const end = offset + 3;
      return { items: matches.slice(offset, end), nextCursor: end < matches.length ? String(end) : undefined };
    },
  };
}

export function makeColumns(directory: ChoiceSource, customCells: boolean): TableweaveColumn<RecordRow>[] {
  return [
    { id: "id", header: "Reference", accessor: (row) => row.id, sortable: true, filter: "text" },
    { id: "name", header: "Work item", accessor: (row) => row.name, sortable: true, filter: "text" },
    { id: "status", header: "Status", accessor: (row) => row.status, sortable: true, filter: "choice",
      cell: customCells ? (row) => <Status status={row.status} /> : undefined },
    { id: "effort", header: "Effort", accessor: (row) => row.effort, sortable: true, filter: "number" },
    { id: "due", header: "Due date", accessor: (row) => row.due, sortable: true, filter: "date",
      cell: customCells ? (row) => <DateCell value={row.due} /> : undefined },
    { id: "assignee", header: "Assignee", accessor: (row) => row.assignee, filter: { kind: "entity", choices: directory },
      cell: customCells ? (row) => people.find(({ id }) => id === row.assignee)?.label ?? "—" : undefined },
    { id: "team", header: "Team", accessor: (row) => row.team, sortable: true, filter: { kind: "choice", choices: { items: teams } } },
    { id: "urgent", header: "Urgent", accessor: (row) => row.urgent, filter: "boolean" },
    { id: "updated", header: "Updated", accessor: (row) => row.updated, sortable: true, filter: "date-time",
      cell: customCells ? (row) => <DateCell value={row.updated} timestamp /> : undefined },
    { id: "labels", header: "Labels", accessor: (row) => row.tags, filter: { kind: "collection", choices: { items: teams } } },
    { id: "tags", header: "Work tags", accessor: (row) => row.tags, filter: { kind: "collection", choices: { items: teams } } },
    { id: "region", header: "Region", accessor: (row) => row.region, filter: { kind: "choice", choices: { items: regions } } },
    { id: "planned", header: "Planned", accessor: (row) => row.planned, filter: "date",
      cell: customCells ? (row) => <DateCell value={row.planned} /> : undefined },
    { id: "window", header: "Work window", accessor: (row) => row.window, filter: "date",
      cell: customCells ? (row) => <DateCell value={row.window} /> : undefined },
    { id: "code", header: "Code", accessor: (row) => row.code, filter: { kind: "custom", customOperators: [{
      id: "prefix", label: "matches code prefix", editor: "custom",
      normalize: (value) => typeof value === "string" && /^[a-z]{2}$/i.test(value) ? value.toUpperCase() : undefined,
      test: (value, prefix) => typeof value === "string" && typeof prefix === "string" && value.startsWith(prefix),
      render: ({ value, onChange }) => <Input aria-label="Code prefix" autoFocus variant="secondary" placeholder="Two letters"
        value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.currentTarget.value)} />,
    }] } },
  ];
}

export const presets = [
  { id: "status", label: "Status tabs", kind: "tabs", field: "status", defaultValue: "all", options: [
    { id: "all", label: "All work" }, ...states.map((status) => ({ id: status, label: status, values: [status] })),
  ] },
  { id: "region", label: "Region", kind: "select", field: "region", choices: { items: [...regions, { id: null, label: "All regions" }] } },
  { id: "search", label: "Search work", kind: "search", fields: ["name"] },
  { id: "tags", label: "Work tags", kind: "multi-select", field: "tags", choices: { items: teams } },
  { id: "planned", label: "Planned day", kind: "date", field: "planned", shortcuts: [{ id: "nov3", label: "November 3", value: "2026-11-03" }] },
  { id: "window", label: "Work window", kind: "date-range", field: "window", shortcuts: [{ id: "nov1-5", label: "November 1–5", value: ["2026-11-01", "2026-11-05"] }] },
] as const satisfies readonly TableweavePreset<RecordRow>[];

export type PresetId = typeof presets[number]["id"];
export const initialColumnVisibility = {
  team: false, urgent: false, updated: false, labels: false, tags: false,
  region: false, planned: false, window: false, code: false,
};
