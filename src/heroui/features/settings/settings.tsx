import { Button } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { getTablePreferences } from "@/table/preferences.js";
import { EditorSheet, SheetAction, SheetPanel, type SheetState } from "@/ui/editor-sheet/sheet.js";
import { Icon } from "@/ui/icons/icon.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";
import type { LayoutChoice } from "../gallery/layout.js";
import { Layout } from "./layout.js";
import type { TableLayout } from "./layout.js";
import { LoadLimit } from "./load-limit.js";
import { ShownColumns } from "./shown-columns.js";

type Editor = "columns" | "limit" | "layout";
type SettingsView = "menu" | Editor;

export function Settings<T>({ table, choice, layout, onLayoutChange, sheet, pending }: {
  table: Table<T>;
  choice?: LayoutChoice;
  layout: TableLayout;
  onLayoutChange: (value: TableLayout) => void;
  sheet?: SheetState;
  pending: boolean;
}) {
  const { messages: { settings: copy, common } } = useMessages();
  const [view, setView] = useState<SettingsView>("menu");
  const entries = {
    columns: useRef<HTMLButtonElement>(null),
    limit: useRef<HTMLButtonElement>(null),
    layout: useRef<HTMLButtonElement>(null),
  };
  const backButton = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<RefObject<HTMLButtonElement | null> | null>(null);
  const visible = table.getVisibleLeafColumns().map(({ id }) => id);
  const { pageSize } = table.getState().pagination;
  const paginated = Boolean(table.options.manualPagination || table.options.getPaginationRowModel);
  const gallery = choice?.value === "gallery";
  const activeSwitches = gallery ? 0 : Object.values(layout).filter(Boolean).length;

  useLayoutEffect(() => {
    if (gallery && view === "columns") {
      navigate("menu", entries.layout);
      return;
    }
    // A container resize can unmount the focused Shown columns entry or table option.
    const fallback = view === "menu" ? entries.layout : backButton;
    if (nextFocus.current) nextFocus.current.current?.focus();
    else if (gallery && document.activeElement === document.body) fallback.current?.focus({ preventScroll: true });
    nextFocus.current = null;
  }, [view, gallery]);

  function navigate(next: SettingsView, target: RefObject<HTMLButtonElement | null>) {
    nextFocus.current = target;
    setView(next);
  }

  const trigger = (
    <Button aria-label={copy.label} isIconOnly size="sm" variant="secondary">
      <Icon name="settings" />
    </Button>
  );
  const editors = {
    columns: <ShownColumns table={table} visible={visible} />,
    limit: <LoadLimit table={table} pageSize={pageSize} />,
    layout: <Layout choice={choice} value={layout} onChange={onLayoutChange} />,
  };
  function done(loading: boolean) {
    return <SheetAction pending={loading}>{loading ? copy.pending : common.done}</SheetAction>;
  }

  function entry(id: Editor, value: number | string) {
    const disabled = id === "limit" && !paginated;
    const button = (
      <Button ref={entries[id]} size="sm" variant="ghost" className="tw-settings-entry" isDisabled={disabled}
        onPress={sheet ? undefined : () => navigate(id, backButton)}>
        <span className="tw-settings-entry-content">
          <span>{copy[id]}</span>
          <span className="tw-settings-entry-value">
            {value}
            <Icon name="chevron-end" />
          </span>
        </span>
      </Button>
    );
    if (!sheet || disabled) return button;
    return (
      <EditorSheet nested trigger={button} isOpen={view === id} onOpenChange={(open) => setView(open ? id : "menu")}>
        <SheetPanel title={copy[id]} footer={done(pending && id === "limit")}>
          {editors[id]}
        </SheetPanel>
      </EditorSheet>
    );
  }

  const menu = (
    <div className="tw-settings-entries">
      {!gallery && entry("columns", visible.length)}
      {entry("limit", paginated ? pageSize : "—")}
      {entry("layout", activeSwitches)}
      <Button size="sm" variant="ghost" className="tw-settings-entry" onPress={() => getTablePreferences(table).reset()}>
        <span className="tw-settings-entry-content">
          <span>{copy.reset}</span>
          <Icon name="reset" className="tw-settings-entry-value" />
        </span>
      </Button>
    </div>
  );
  function onOpenChange(open: boolean) {
    if (open) setView("menu");
    sheet?.onOpenChange(open);
  }

  if (sheet) return (
    <EditorSheet trigger={trigger} isOpen={sheet.isOpen} onOpenChange={onOpenChange}>
      <SheetPanel title={copy.label} footer={done(pending && view !== "limit")}>
        {menu}
      </SheetPanel>
    </EditorSheet>
  );

  return (
    <ValueEditorPopover
      title={view === "menu" ? copy.label : copy[view]}
      onOpenChange={onOpenChange}
      back={view === "menu" ? undefined : {
        label: copy.back,
        ref: backButton,
        onPress: () => navigate("menu", entries[view]),
      }}
      trigger={trigger}
    >
      {view === "menu" ? menu : editors[view]}
    </ValueEditorPopover>
  );
}
