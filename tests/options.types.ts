import { useTableweave } from "tableweave";
import type { TableweaveQuery } from "tableweave";

// Checked by tsc; never rendered.
export function useTypeExamples(query: TableweaveQuery) {
  const rows = [{ id: "work", name: "Review" }];
  const config = { columns: [{ id: "name", header: "Name", accessor: (row: (typeof rows)[number]) => row.name }] };
  const accepted = { ...config, query, onQueryChange: (_next: TableweaveQuery) => {} };
  const bySku = [{ sku: "A-01" }];
  const custom = { rows: bySku, columns: [{ id: "sku", header: "SKU", accessor: (row: (typeof bySku)[number]) => row.sku }] };

  useTableweave({ ...config, rows });
  useTableweave({ ...config, rows, getRowId: (row) => row.name });
  useTableweave({ ...custom, getRowId: (row) => row.sku });
  useTableweave({ ...accepted, server: { page: undefined } });
  useTableweave({ ...accepted, server: { page: { rows, rowCount: 1, pagination: query.pagination } } });

  // @ts-expect-error Rows without a required string id need a callback.
  useTableweave(custom);
  // @ts-expect-error A union with potentially missing IDs needs a callback.
  useTableweave({ rows: [{ id: "work" }, { id: 123 }], columns: [] });
  // @ts-expect-error A server page already supplies its own rows.
  useTableweave({ ...accepted, rows, server: { page: undefined } });
  // @ts-expect-error Server pagination is controlled, not initialized by the hook.
  useTableweave({ ...accepted, initialPageSize: 10, server: { page: undefined } });
  // @ts-expect-error Server mode requires the change handler.
  useTableweave({ ...config, query, server: { page: undefined } });
}
