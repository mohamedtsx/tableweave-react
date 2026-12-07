import { Button, Pagination as HeroPagination } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import type { TableweavePageInfo } from "../../../table/page.js";
import { useMessages } from "../../locales/use-messages.js";

function visiblePages(current: number, count: number) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, "end-gap", count];
  if (current >= count - 2) return [1, "start-gap", count - 2, count - 1, count];
  return [1, "start-gap", current - 1, current, current + 1, "end-gap", count];
}

export function Pagination<T>({ table, page, disabled }: { table: Table<T>; page: TableweavePageInfo; disabled: boolean }) {
  const { messages: { pagination: copy } } = useMessages();
  const { pagination: { pageIndex, pageSize }, rowCount: total } = page;
  const current = pageIndex + 1;
  const count = Math.ceil(total / pageSize);
  const displayed = table.getRowModel().rows.length;
  const offset = pageIndex * pageSize;

  return (
    <div className="tw-table-footer">
      <HeroPagination aria-label={copy.label}>
        <HeroPagination.Summary aria-live="polite">
          {displayed ? copy.range(offset + 1, offset + displayed, total) : total ? copy.range(0, 0, total) : copy.empty}
        </HeroPagination.Summary>
        <div className="tw-pagination-rail">
          <HeroPagination.Content>
            <HeroPagination.Item>
              <HeroPagination.Previous className="tw-pagination-button tw-pagination-arrow" aria-label={copy.previous} isDisabled={disabled || current <= 1} onPress={() => table.setPageIndex(pageIndex - 1)}>
                <HeroPagination.PreviousIcon />
              </HeroPagination.Previous>
            </HeroPagination.Item>
              {visiblePages(current, count).map((page) => (
              <HeroPagination.Item key={page}>
                {typeof page !== "number" ? <HeroPagination.Ellipsis /> : (
                  <Button size="sm" isIconOnly isDisabled={disabled} variant={page === current ? "primary" : "ghost"}
                    className={page === current ? undefined : "tw-pagination-button"}
                    aria-label={copy.page(page)} aria-current={page === current ? "page" : undefined}
                    onPress={() => table.setPageIndex(page - 1)}>
                    {page}
                  </Button>
                )}
              </HeroPagination.Item>
            ))}
            <HeroPagination.Item>
              <HeroPagination.Next className="tw-pagination-button tw-pagination-arrow" aria-label={copy.next} isDisabled={disabled || current >= count} onPress={() => table.setPageIndex(pageIndex + 1)}>
                <HeroPagination.NextIcon />
              </HeroPagination.Next>
            </HeroPagination.Item>
          </HeroPagination.Content>
        </div>
      </HeroPagination>
    </div>
  );
}
