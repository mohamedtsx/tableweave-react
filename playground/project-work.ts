import type { TableweaveColumn } from "tableweave";

export interface Work {
  id: string;
  name: string;
  status: string;
  updated: string;
}

export const work: Work[] = [
  { id: "TW-001", name: "Design review", status: "Ready", updated: "Nov 29, 2026" },
  { id: "TW-002", name: "Documentation update", status: "Ready", updated: "Nov 29, 2026" },
  { id: "TW-003", name: "Release checklist", status: "Ready", updated: "Nov 29, 2026" },
];

export const columns: TableweaveColumn<Work>[] = [
  { id: "reference", header: "Reference", accessor: (row) => row.id },
  { id: "name", header: "Name", accessor: (row) => row.name },
  { id: "status", header: "Status", accessor: (row) => row.status },
  { id: "updated", header: "Updated", accessor: (row) => row.updated },
];
