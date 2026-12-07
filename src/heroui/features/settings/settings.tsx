import { Button } from "@heroui/react";
import type { Table } from "@tanstack/react-table";
import { useLayoutEffect, useRef, useState } from "react";
import type { Ref, RefObject } from "react";
import { useMessages } from "../../locales/use-messages.js";
import { Icon } from "../../ui/icons/icon.js";
import { ValueEditorPopover } from "../../ui/value-editor-popover/popover.js";
import { LoadLimit } from "./load-limit.js";
import { ShownColumns } from "./shown-columns.js";

type SettingsView = "menu" | "visibility" | "limit";

function SettingEntry({ label, value, onPress, ref }: {
  label: string;
  value?: number;
  onPress: () => void;
  ref: Ref<HTMLButtonElement>;
}) {
  return (
    <Button ref={ref} size="sm" variant="ghost" className="tw-settings-entry" isDisabled={value === undefined} onPress={onPress}>
      <span className="tw-settings-entry-content">
        <span>{label}</span>
        <span className="tw-settings-entry-value">
          {value ?? "—"}
          <Icon name="chevron-end" />
        </span>
      </span>
    </Button>
  );
}

export function Settings<T>({ table }: { table: Table<T> }) {
  const { messages: { settings: copy } } = useMessages();
  const [view, setView] = useState<SettingsView>("menu");
  const visibilityEntry = useRef<HTMLButtonElement>(null);
  const limitEntry = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<RefObject<HTMLButtonElement | null> | null>(null);
  const visible = table.getVisibleLeafColumns().map(({ id }) => id);
  const { pageSize } = table.getState().pagination;

  useLayoutEffect(() => {
    nextFocus.current?.current?.focus();
    nextFocus.current = null;
  }, [view]);

  function navigate(next: SettingsView, target: RefObject<HTMLButtonElement | null>) {
    nextFocus.current = target;
    setView(next);
  }

  return (
    <ValueEditorPopover
      title={view === "visibility" ? copy.columns : view === "limit" ? copy.limit : copy.label}
      onOpenChange={(open) => { if (open) setView("menu"); }}
      back={view === "menu" ? undefined : {
        label: copy.back,
        ref: backButton,
        onPress: () => navigate("menu", view === "visibility" ? visibilityEntry : limitEntry),
      }}
      trigger={
        <Button aria-label={copy.label} isIconOnly size="sm" variant="secondary">
          <Icon name="settings" />
        </Button>
      }
    >
      {view === "menu" && (
        <div className="tw-settings-entries">
          <SettingEntry label={copy.columns} value={visible.length} ref={visibilityEntry} onPress={() => navigate("visibility", backButton)} />
          <SettingEntry label={copy.limit} value={table.options.manualPagination || table.options.getPaginationRowModel ? pageSize : undefined} ref={limitEntry} onPress={() => navigate("limit", backButton)} />
        </div>
      )}
      {view === "visibility" && <ShownColumns table={table} visible={visible} />}
      {view === "limit" && <LoadLimit table={table} pageSize={pageSize} />}
    </ValueEditorPopover>
  );
}
