import { SearchField, Spinner } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useMessages } from "@/locales/use-messages.js";
import type { PresetValueProps } from "./types.js";

export function SearchPreset({ label, value, delay, setValue, pending }: PresetValueProps & { label: string; delay: number }) {
  const { messages: { common } } = useMessages();
  const accepted = typeof value === "string" ? value : "";
  const [draft, setDraft] = useState(accepted);
  const proposed = useRef<string | undefined>(undefined);
  function submit(term: string) {
    proposed.current = term.trim();
    if (!setValue(term)) proposed.current = undefined;
  }
  const send = useDebouncedCallback(submit, delay);
  useEffect(() => () => send.cancel(), [send]);
  useEffect(() => {
    // A parent can acknowledge the last submission while the next is still
    // being typed. Leave that newer draft on its original debounce deadline.
    const acknowledged = proposed.current === accepted;
    proposed.current = undefined;
    if (acknowledged && send.isPending()) return;
    send.cancel();
    setDraft((text) => text.trim() === accepted ? text : accepted);
  }, [accepted, send]);
  return (
    <SearchField className="tw-record-search" aria-label={label} variant="secondary" value={draft}
      onSubmit={() => { send.cancel(); submit(draft); }} onChange={(term) => {
        setDraft(term);
        if (delay === 0 || term === "") { send.cancel(); submit(term); }
        else send(term);
      }}>
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input className="tw-record-search-input" placeholder={`${label}…`} />
        {pending ? <span className="tw-search-pending"><Spinner size="sm" aria-hidden="true" /></span>
          : <SearchField.ClearButton aria-label={common.clearSearch} />}
      </SearchField.Group>
    </SearchField>
  );
}
