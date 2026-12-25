import { Button } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useLayoutEffect, useRef, useState } from "react";
import type { Ref, RefObject } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";
import { ValueEditorPopover } from "@/ui/value-editor-popover/popover.js";
import type { LayoutChoice } from "../gallery/layout.js";
import { Layout } from "./layout.js";
import type { TableLayout } from "./layout.js";
import { LoadLimit } from "./load-limit.js";
import { ShownColumns } from "./shown-columns.js";

type SettingsView = "menu" | "columns" | "limit" | "layout";

function SettingEntry({ label, value, disabled, onPress, ref }: {
  label: string;
  value: number | string;
  disabled?: boolean;
  onPress: () => void;
  ref: Ref<HTMLButtonElement>;
}) {
  return (
    <Button ref={ref} size="sm" variant="ghost" className="tw-settings-entry" isDisabled={disabled} onPress={onPress}>
      <span className="tw-settings-entry-content">
        <span>{label}</span>
        <span className="tw-settings-entry-value">
          {value}
          <Icon name="chevron-end" />
        </span>
      </span>
    </Button>
  );
}

export function Settings<T>({ table, choice, layout, onLayoutChange }: {
  table: Table<T>;
  choice?: LayoutChoice;
  layout: TableLayout;
  onLayoutChange: (value: TableLayout) => void;
}) {
  const { messages: { settings: copy } } = useMessages();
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

  return (
    <ValueEditorPopover
      title={view === "menu" ? copy.label : copy[view]}
      onOpenChange={(open) => { if (open) setView("menu"); }}
      back={view === "menu" ? undefined : {
        label: copy.back,
        ref: backButton,
        onPress: () => navigate("menu", entries[view]),
      }}
      trigger={
        <Button aria-label={copy.label} isIconOnly size="sm" variant="secondary">
          <Icon name="settings" />
        </Button>
      }
    >
      {view === "menu" && (
        <div className="tw-settings-entries">
          {!gallery && <SettingEntry label={copy.columns} value={visible.length} ref={entries.columns} onPress={() => navigate("columns", backButton)} />}
          <SettingEntry label={copy.limit} value={paginated ? pageSize : "—"} disabled={!paginated} ref={entries.limit} onPress={() => navigate("limit", backButton)} />
          <SettingEntry label={copy.layout} value={activeSwitches} ref={entries.layout} onPress={() => navigate("layout", backButton)} />
        </div>
      )}
      {view === "columns" && <ShownColumns table={table} visible={visible} />}
      {view === "limit" && <LoadLimit table={table} pageSize={pageSize} />}
      {view === "layout" && <Layout choice={choice} value={layout} onChange={onLayoutChange} />}
    </ValueEditorPopover>
  );
}
