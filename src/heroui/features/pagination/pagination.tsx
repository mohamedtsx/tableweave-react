import { Pagination as HeroPagination } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import type { PressEvent } from "react-aria-components";
import type { TableweavePageInfo } from "@/table";
import type { Messages } from "@/locales/messages.js";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";
import { RefreshIndicator } from "../recovery/recovery.js";

function visiblePages(current: number, count: number, destination?: number) {
  // Reuse the gap's slot so a hidden destination doesn't shift the focused arrow.
  function gap(first: number, last: number) {
    return destination !== undefined && destination >= first && destination <= last ? destination : `gap-${first}`;
  }
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (current <= 3) return [1, 2, 3, gap(4, count - 1), count];
  if (current >= count - 2) return [1, gap(2, count - 3), count - 2, count - 1, count];
  return [1, gap(2, current - 2), current - 1, current, current + 1, gap(current + 2, count - 1), count];
}

export function pageDestination({ pagination, rowCount }: TableweavePageInfo, { pageIndex, pageSize }: TableweavePageInfo["pagination"]) {
  if (pageSize === pagination.pageSize && pageIndex !== pagination.pageIndex && pageIndex * pageSize < rowCount) {
    return pageIndex + 1;
  }
}

export function pageSummary({ pagination, rowCount }: TableweavePageInfo, displayed: number, copy: Messages["pagination"]) {
  const offset = pagination.pageIndex * pagination.pageSize;
  return displayed ? copy.range(offset + 1, offset + displayed, rowCount) : rowCount ? copy.range(0, 0, rowCount) : copy.empty;
}

export function Pagination<T>({ table, page, summary, disabled, pending, destination, onPointerPage }: {
  table: Table<T>; page: TableweavePageInfo; summary: string; disabled: boolean; pending: boolean;
  destination?: number;
  onPointerPage: (event: PressEvent, index?: number) => void;
}) {
  const { messages: { pagination: copy } } = useMessages();
  const { pagination: { pageIndex, pageSize }, rowCount: total } = page;
  const current = pageIndex + 1;
  const primary = destination ?? current;
  const count = Math.ceil(total / pageSize);
  // Keep the focused button mounted and focusable programmatically while a
  // retained page is read-only. Remove disabled controls from the tab order.
  const previousDisabled = disabled || current <= 1;
  const nextDisabled = disabled || current >= count;

  function navigate(index: number) {
    return (event: PressEvent) => {
      onPointerPage(event, index !== pageIndex ? index : undefined);
      table.setPageIndex(index);
    };
  }

  return (
    <div className="tw-table-footer">
      <HeroPagination aria-label={copy.label}>
        <HeroPagination.Summary>{summary}</HeroPagination.Summary>
        <div className="tw-pagination-navigation">
          <RefreshIndicator active={pending && destination === undefined} />
          <div className="tw-pagination-rail">
            <HeroPagination.Content>
              <HeroPagination.Item>
                <HeroPagination.Previous className="tw-pagination-button tw-pagination-arrow" aria-label={copy.previous}
                  aria-disabled={previousDisabled || undefined} excludeFromTabOrder={previousDisabled}
                  onPress={previousDisabled ? undefined : navigate(pageIndex - 1)}>
                  <HeroPagination.PreviousIcon />
                </HeroPagination.Previous>
              </HeroPagination.Item>
              {visiblePages(current, count, destination).map((page) => (
                <HeroPagination.Item key={page}>
                  {typeof page !== "number" ? <HeroPagination.Ellipsis /> : (
                    <Button size="sm" isIconOnly aria-disabled={disabled || undefined} excludeFromTabOrder={disabled}
                      variant={page === primary ? "primary" : "ghost"}
                      className={page === primary ? undefined : "tw-pagination-button"}
                      aria-label={copy.page(page)} aria-current={page === current ? "page" : undefined}
                      onPress={disabled ? undefined : navigate(page - 1)}>
                      {page === destination ? <RefreshIndicator active color="current" /> : page}
                    </Button>
                  )}
                </HeroPagination.Item>
              ))}
              <HeroPagination.Item>
                <HeroPagination.Next className="tw-pagination-button tw-pagination-arrow" aria-label={copy.next}
                  aria-disabled={nextDisabled || undefined} excludeFromTabOrder={nextDisabled}
                  onPress={nextDisabled ? undefined : navigate(pageIndex + 1)}>
                  <HeroPagination.NextIcon />
                </HeroPagination.Next>
              </HeroPagination.Item>
            </HeroPagination.Content>
          </div>
        </div>
      </HeroPagination>
    </div>
  );
}
