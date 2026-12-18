import { useState } from "react";
import { createRoot } from "react-dom/client";
import { useTableweave, type TableweaveQuery } from "tableweave";
import { DataTable } from "tableweave/heroui";

const pagination = { pageIndex: 0, pageSize: 10 };
const initial: TableweaveQuery = { pagination, sorting: [], presets: {}, builder: { join: "all", rules: [] } };

// The Playground accepts immediately. This parent can hold a proposal while
// the user keeps typing, independently of when server rows arrive.
function ControlledSearch() {
  const [query, setQuery] = useState(initial);
  const [proposals, setProposals] = useState<TableweaveQuery[]>([]);
  const table = useTableweave<{ id: string }>({
    columns: [{ id: "id", header: "ID", accessor: row => row.id }],
    presets: [{ kind: "search", id: "q", fields: ["id"], label: "Search", debounce: 350 }],
    query, onQueryChange: next => setProposals(previous => [...previous, next]),
    server: { page: { rows: [], rowCount: 0, pagination } },
  });
  return <>
    <DataTable label="Items" table={table} />
    <button onClick={() => setQuery(proposals[0])}>Accept first</button>
    <button onClick={() => setQuery(initial)}>Reset</button>
    <output>{proposals.map(item => item.presets.q).join(",")}</output>
  </>;
}

createRoot(document.body.appendChild(document.createElement("div"))).render(<ControlledSearch />);
