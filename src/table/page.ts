import type { PaginationState, Table } from "@tanstack/react-table";

export interface TableweavePageInfo {
  pagination: PaginationState;
  rowCount: number;
}

export interface TableweavePage<T> extends TableweavePageInfo {
  rows: T[];
}

const pageKey = Symbol("tableweave.page");
export const pageMeta = ({ pagination, rowCount }: TableweavePageInfo) => ({ [pageKey]: { pagination, rowCount } });

export function getTableweavePage<T>(table: Table<T>): TableweavePageInfo | undefined {
  if (table.options.manualPagination) return (table.options.meta as { [pageKey]?: TableweavePageInfo } | undefined)?.[pageKey];
  return { pagination: table.getState().pagination, rowCount: table.getRowCount() };
}
