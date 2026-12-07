import { Button, Chip } from "@heroui/react";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { useTableweave } from "tableweave";
import type { TableweaveColumn, TableweavePreset } from "tableweave";
import { DataTable } from "tableweave/heroui";
import type { TableRecovery } from "tableweave/heroui";
import "./styles.css";

type Item = { sku: string; product: string; units: number; location: string; stocked: boolean };
const items: Item[] = [
  { sku: "INV-101", product: "Packing tape", units: 124, location: "North · A3", stocked: true },
  { sku: "INV-102", product: "Label rolls", units: 8, location: "North · B2", stocked: true },
  { sku: "INV-103", product: "Shelf tags", units: 0, location: "South · D1", stocked: false },
  { sku: "INV-104", product: "Storage bins", units: 12, location: "South · D2", stocked: true },
  { sku: "INV-105", product: "Pallet wrap", units: 6, location: "North · A4", stocked: true },
];
const columns: TableweaveColumn<Item>[] = [
  { id: "sku", header: "SKU", accessor: (item) => item.sku, sortable: true, filter: "text" },
  { id: "product", header: "Product", accessor: (item) => item.product, sortable: true },
  { id: "units", header: "Units", accessor: (item) => item.units, sortable: true, filter: "number" },
  { id: "location", header: "Aisle", accessor: (item) => item.location, filter: "text" },
  { id: "stocked", header: "Status", accessor: (item) => item.stocked, cell: (item) => (
    <Chip size="sm" variant="soft" color={item.stocked ? "success" : "warning"}>{item.stocked ? "In stock" : "Awaiting stock"}</Chip>
  ) },
];
const presets: TableweavePreset<Item>[] = [
  { id: "stock", label: "Stock status", kind: "tabs", field: "stocked", defaultValue: "all", options: [
    { id: "all", label: "All stock" }, { id: "available", label: "In stock", test: (value) => value === true },
    { id: "waiting", label: "Awaiting stock", test: (value) => value === false },
  ] },
  { id: "search", label: "Find a product", kind: "search", fields: ["product"] },
];
const getRowId = (item: Item) => item.sku;
const selectable = (item: Item) => item.stocked;

function Inventory() {
  const [rows, setRows] = useState(items);
  const [notice, setNotice] = useState("");
  const [fail, setFail] = useState(false);
  const recovery: TableRecovery | undefined = fail
    ? { kind: "refresh-error", obsolete: true, action: { label: "Retry inventory", onPress: () => setFail(false) } }
    : undefined;
  const table = useTableweave({ rows, columns, presets, getRowId, selectable, initialPageSize: 3 });
  const countItem = (item: Item) => setNotice(`${item.product}: ${item.units} units counted.`);

  return <main className="mx-auto max-w-6xl space-y-4 px-4 py-12">
    <header className="space-y-1"><h1 className="text-xl font-semibold">Warehouse inventory</h1><p className="text-sm text-muted">Count stock across pages, or open a product to check its aisle.</p></header>
    <DataTable table={table} label="Inventory" showSettings getRowLabel={(item) => item.product} recovery={recovery}
      toolbarActions={<Button size="sm" variant="secondary" isDisabled={fail} onPress={() => setFail(true)}>Simulate refresh failure</Button>}
      bulkActions={({ ids, rows: loaded, busy, clear }) => <Button size="sm" variant="secondary" isDisabled={busy}
        onPress={() => { setNotice(`Counted ${loaded.length} of ${ids.length} selected items (${ids.join(", ")}).`); clear(); }}>Count selected</Button>}
      rowActions={({ row, busy }) => <Button size="sm" variant="ghost" isDisabled={busy} aria-label={`Count ${row.product}`} onPress={() => countItem(row)}>Count</Button>}
      details={{ title: (item) => item.product, render: ({ row }) => <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 pt-4">
        <dt>SKU</dt><dd>{row.sku}</dd><dt>Aisle</dt><dd>{row.location}</dd><dt>Available units</dt><dd>{row.units}</dd>
      </dl>, actions: ({ row, busy }) => <>
        <Button size="sm" variant="secondary" isDisabled={busy} onPress={() => setRows((before) => before.map((item) => item.sku === row.sku ? { ...item, units: item.units + 1, stocked: true } : item))}>Add one unit</Button>
        <Button size="sm" variant="ghost" isDisabled={busy} onPress={() => setRows((before) => before.filter((item) => item.sku !== row.sku))}>Remove demo record</Button>
      </> }} />
    {notice && <p className="text-sm wrap-anywhere" role="status">{notice}</p>}
    <a className="text-sm underline" href="/">Project Work overview</a>
  </main>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Inventory /></StrictMode>);
