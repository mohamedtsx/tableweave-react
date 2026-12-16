import { Drawer } from "@heroui/react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { useMessages } from "@/locales/use-messages.js";

export interface RowContext<T> {
  id: string;
  row: T;
  busy: boolean;
}

/** @deprecated Use `RowContext` from `rowActions` and manage dismissal in the app. */
export interface DetailsContext<T> extends RowContext<T> {
  close: () => void;
}

/** @deprecated Use `rowActions` to open an app-owned record view. */
export interface RecordDetails<T> {
  title?: (row: T) => string;
  render: (context: DetailsContext<T>) => ReactNode;
  actions?: (context: DetailsContext<T>) => ReactNode;
}

export function useDetails<T>(config: RecordDetails<T> | undefined, getRow: (id: string) => T | undefined,
  busy: boolean, fallback: RefObject<HTMLElement | null>) {
  const { messages: { details: copy } } = useMessages();
  const [id, setId] = useState<string>();
  const opener = useRef<HTMLElement>(null);
  const row = id !== undefined && config ? getRow(id) : undefined;
  const valid = id !== undefined && row !== undefined;

  useLayoutEffect(() => {
    if (id !== undefined && !valid) setId(undefined);
  }, [id, valid]);

  function open(id: string, trigger: HTMLElement) {
    opener.current = trigger;
    setId(id);
  }

  function restoreFocus() {
    const trigger = opener.current;
    const target = trigger?.isConnected && !trigger.matches(':disabled,[aria-disabled="true"]') ? trigger : fallback.current;
    // The grid's default scope restoration targets a cell rather than its Details button.
    queueMicrotask(() => target?.focus({ preventScroll: true }));
    return target;
  }

  const close = () => setId(undefined);
  const context = valid ? { id, row, busy, close } : undefined;
  return {
    open,
    panel: <Drawer.Backdrop isOpen={valid} onOpenChange={(next) => { if (!next) close(); }} restoreFocus={restoreFocus}>
      {/* HeroUI's right placement uses logical end alignment. */}
      <Drawer.Content placement="right">
        <Drawer.Dialog className="tw-details">
          <Drawer.CloseTrigger aria-label={copy.close} autoFocus />
          <Drawer.Header><Drawer.Heading>{(context && config?.title?.(context.row)) || (id ? copy.forRow(id) : copy.label)}</Drawer.Heading></Drawer.Header>
          {context && config && <>
            <Drawer.Body>{config.render(context)}</Drawer.Body>
            {config.actions && <Drawer.Footer>{config.actions(context)}</Drawer.Footer>}
          </>}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>,
  };
}
