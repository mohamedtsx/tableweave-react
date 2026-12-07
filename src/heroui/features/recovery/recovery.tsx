import { Button, Spinner } from "@heroui/react";
import { useMessages } from "../../locales/use-messages.js";

type Action = { label: string; onPress: () => void };

export type TableRecovery =
  | { kind: "loading" }
  | { kind: "error" | "empty" | "no-results"; action?: Action }
  | { kind: "refreshing"; obsolete?: boolean }
  | { kind: "refresh-error"; obsolete?: boolean; action?: Action };

export function Recovery({ state }: { state: TableRecovery }) {
  const { messages } = useMessages();
  const pending = state.kind === "loading" || state.kind === "refreshing";
  const failed = state.kind === "error" || state.kind === "refresh-error";
  const action = "action" in state ? state.action : undefined;
  return (
    <div className="tw-recovery">
      <div className="tw-recovery-message" role={failed ? "alert" : "status"}>
        {pending && <Spinner size="sm" aria-hidden="true" />}
        <span>{messages.recovery[state.kind]}</span>
      </div>
      {action && <Button size="sm" variant="secondary" onPress={action.onPress}>{action.label}</Button>}
    </div>
  );
}
