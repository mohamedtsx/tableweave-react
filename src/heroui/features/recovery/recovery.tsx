import { Spinner } from "@heroui/react";
import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";

type Action = { label: string; onPress: () => void };

/** Where to show progress for an accepted request while a snapshot is retained. */
export type TablePendingTarget = "query" | "filter" | "sort" | "page" | "page-size" | { presetId: string };

export type TableRefreshEffect = "dim" | "pulse" | "none";

export type TableRecovery =
  | { kind: "loading" }
  | { kind: "error" | "empty" | "no-results"; action?: Action }
  | { kind: "refreshing"; obsolete?: boolean; pending?: TablePendingTarget }
  | { kind: "refresh-error"; obsolete?: boolean; action?: Action };

export function Recovery({ state, focusFallback }: { state: TableRecovery; focusFallback: RefObject<HTMLElement | null> }) {
  const { messages } = useMessages();
  const failed = state.kind === "error" || state.kind === "refresh-error";
  const action = "action" in state ? state.action : undefined;
  const tone = state.kind === "refresh-error" ? (state.obsolete ? "danger" : "warning") : undefined;
  const message = state.kind === "refresh-error" && !state.obsolete
    ? messages.recovery.refreshFailed : messages.recovery[state.kind];
  return (
    <div className="tw-recovery" data-tone={tone}>
      <div className="tw-recovery-message" role={failed ? "alert" : undefined}>
        {state.kind === "loading" && <Spinner size="sm" aria-hidden="true" />}
        <span>{message}</span>
      </div>
      {action && <Button size="sm" variant={tone === "danger" ? "danger-soft" : "secondary"} onPress={({ target }) => {
        const hadFocus = target === document.activeElement;
        action.onPress();
        if (hadFocus) requestAnimationFrame(() => {
          if (!target.isConnected && document.activeElement === document.body) focusFallback.current?.focus({ preventScroll: true });
        });
      }}>{action.label}</Button>}
    </div>
  );
}

export function RefreshIndicator({ active, color }: { active: boolean; color?: "current" }) {
  return <span className="tw-refresh-slot" aria-hidden="true">{active && <Spinner size="sm" color={color} />}</span>;
}

export function RecoveryStatus({ message }: { message: string }) {
  const [announcement, setAnnouncement] = useState("");
  // Keep the live region mounted before inserting text, including on first load.
  useEffect(() => { setAnnouncement(message); }, [message]);
  return <span className="tw-visually-hidden" role="status" data-live-announcer="true">{announcement}</span>;
}
