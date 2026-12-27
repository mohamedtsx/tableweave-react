import { Checkbox, Label } from "@heroui/react";
import type { Row, Table } from "@tanstack/react-table";
import { useLayoutEffect, useRef } from "react";
import type { ReactNode, Ref } from "react";
import type { PressEvent } from "react-aria-components";
import type { TableweavePageInfo } from "@/table";
import { getTableweaveBuilder, stableJson } from "@/table/filters/builder.js";
import { useMessages } from "@/locales/use-messages.js";
import type { RowContext } from "../details/details.js";
import type { TableRecovery } from "../recovery/recovery.js";

export interface CardContext<T> extends RowContext<T> {
  selected: boolean;
  obsolete: boolean;
  /** Place once, independently of actions. Null when selection is off. */
  selection: ReactNode;
  /** Existing row tools, withheld on obsolete results. */
  actions: ReactNode;
}

export interface GalleryOptions<T> {
  renderCard: (context: CardContext<T>) => ReactNode;
  /** Prefer Gallery below this frame width in CSS pixels. Defaults to 640. */
  breakpoint?: number;
  /** Preferred minimum card width in CSS pixels. Defaults to 280. */
  minCardWidth?: number;
  /**
   * Cards fill a single column by default and cap at 420 CSS px when multiple columns fit.
   * Set 420 explicitly to keep that cap at every width. The cap also limits the preferred minimum.
   */
  maxCardWidth?: number;
}

export function useGalleryPageScroll<T>(table: Table<T>, active: boolean, page?: TableweavePageInfo, recovery?: TableRecovery) {
  const list = useRef<HTMLUListElement>(null);
  const target = useRef<{ from?: string; to: string; trigger: Element; keyboard: boolean; failed?: boolean }>(undefined);
  const mobile = () => active && window.matchMedia("(max-width: 40rem)").matches;

  // Another query can also land on the requested page, especially page one.
  function pageKey(index: number) {
    const { pagination, sorting } = table.getState();
    const builder = getTableweaveBuilder(table);
    return stableJson([index, pagination.pageSize, sorting, builder?.query, builder?.values]);
  }

  useLayoutEffect(() => {
    const pending = target.current;
    if (!pending) return;
    const { pageIndex, pageSize } = table.getState().pagination;
    const current = pageKey(pageIndex);
    // A controlled app can accept the proposal on a later render.
    if (mobile() && current === pending.from) return;
    target.current = undefined;
    if (!mobile() || current !== pending.to) return;

    // A failed request can still deliver the requested page after Retry.
    const failed = recovery?.kind === "error" || recovery?.kind === "refresh-error";
    if (recovery?.kind === "loading" || recovery?.kind === "refreshing" || failed) {
      target.current = { ...pending, from: undefined, failed: failed || pending.failed };
      return;
    }
    const results = list.current;
    if (recovery || page?.pagination.pageIndex !== pageIndex || page.pagination.pageSize !== pageSize || !results?.firstElementChild) return;
    const { activeElement, body } = results.ownerDocument;
    if (pending.keyboard) {
      // Restoring card actions after loading can push the focused pager down.
      if (activeElement === pending.trigger) pending.trigger.scrollIntoView({ block: "nearest", inline: "nearest" });
      return;
    }
    // Retry can return focus to the table frame. Leave other controls in view
    // if the user moved on while waiting for the requested page.
    if (activeElement !== pending.trigger && activeElement !== body &&
        !(pending.failed && activeElement === results.closest(".tw-table-frame"))) return;
    results.focus({ preventScroll: true });
    results.firstElementChild.scrollIntoView({ block: "start", inline: "nearest" });
  });

  function onPointerPage({ target: trigger, pointerType }: PressEvent, index?: number) {
    target.current = index !== undefined && pointerType !== "virtual" && mobile()
      ? { from: pageKey(table.getState().pagination.pageIndex), to: pageKey(index), trigger, keyboard: pointerType === "keyboard" }
      : undefined;
  }
  return { list, onPointerPage };
}

export function Gallery<T>({ options, table, rows, label, getRowLabel, selectionLabel, busy, obsolete, actions, listRef }: {
  options: GalleryOptions<T>;
  listRef: Ref<HTMLUListElement>;
  table: Table<T>;
  rows: Row<T>[];
  label: string;
  getRowLabel?: (row: T) => string;
  selectionLabel?: string;
  busy: boolean;
  obsolete: boolean;
  actions?: (row: Row<T>) => ReactNode;
}) {
  const { messages: { selection } } = useMessages();
  const { minCardWidth = 280, maxCardWidth = 420, renderCard } = options;
  const maximum = Number.isFinite(maxCardWidth) && maxCardWidth > 0 ? maxCardWidth : 420;
  const minimum = Math.min(maximum, Number.isFinite(minCardWidth) && minCardWidth > 0 ? minCardWidth : 280);
  // Twice the track width minus the list width equals the full width for one
  // column and is non-positive for two or more, even when tracks are empty.
  const maxInlineSize = options.maxCardWidth === undefined ? `max(${maximum}px, 200% - 100cqi)` : maximum;
  const selectable = selectionLabel !== undefined;

  function renderItem(row: Row<T>) {
    const selected = selectable && row.getIsSelected();
    const checkbox = selectable ? (
      <Checkbox variant="secondary" aria-label={selection.row(getRowLabel?.(row.original) ?? row.id)}
        isSelected={selected} isDisabled={obsolete || !row.getCanSelect()}
        onChange={(checked) => row.toggleSelected(checked)}>
        <Checkbox.Content className="tw-gallery-select">
          <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
        </Checkbox.Content>
      </Checkbox>
    ) : null;

    return (
      <li key={row.id} style={{ maxInlineSize }}>
        {renderCard({
          id: row.id, row: row.original, busy, obsolete, selected,
          selection: checkbox,
          actions: obsolete ? null : actions?.(row) ?? null,
        })}
      </li>
    );
  }

  return (
    <div className="tw-gallery">
      {selectable && (
        <Checkbox variant="secondary" isDisabled={obsolete || !rows.some((row) => row.getCanSelect())}
          isSelected={table.getIsAllPageRowsSelected()} isIndeterminate={table.getIsSomePageRowsSelected()}
          onChange={(checked) => table.toggleAllPageRowsSelected(checked)}>
          <Checkbox.Content className="tw-gallery-select">
            <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
            <Label>{selectionLabel}</Label>
          </Checkbox.Content>
        </Checkbox>
      )}
      <ul ref={listRef} className="tw-gallery-list" role="list" aria-label={label} tabIndex={-1}
        style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minimum}px), 1fr))` }}>
        {rows.map(renderItem)}
      </ul>
    </div>
  );
}
