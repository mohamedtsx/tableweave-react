import { Button, Spinner } from "@heroui/react";
import { useMessages } from "@/locales/use-messages.js";

type Action = { label: string; onPress: () => void };

export type TableRecovery =
  | { kind: "loading" }
  | { kind: "error" | "empty" | "no-results"; action?: Action }
  | { kind: "refreshing"; obsolete?: boolean; pending?: "query" | { presetId: string } }
  | { kind: "refresh-error"; obsolete?: boolean; action?: Action };

export function Recovery({ state }: { state: TableRecovery }) {
  const { messages } = useMessages();
  const failed = state.kind === "error" || state.kind === "refresh-error";
  const action = "action" in state ? state.action : undefined;
  const tone = state.kind === "refresh-error" ? (state.obsolete ? "danger" : "warning") : undefined;
  return (
    <div className="tw-recovery" data-tone={tone}>
      <div className="tw-recovery-message" role={failed ? "alert" : "status"}>
        {state.kind === "loading" && <Spinner size="sm" aria-hidden="true" />}
        <span>{messages.recovery[state.kind]}</span>
      </div>
      {action && <Button size="sm" variant={tone === "danger" ? "danger-soft" : "secondary"} onPress={action.onPress}>{action.label}</Button>}
    </div>
  );
}

export function RefreshIndicator({ active, local }: { active: boolean; local: boolean }) {
  const { messages } = useMessages();
  return <div className="tw-refresh-slot" role="status">
    {active && <>
      {!local && <Spinner size="sm" aria-hidden="true" />}
      <span className="tw-refresh-description">{messages.recovery.refreshing}</span>
    </>}
  </div>;
}
