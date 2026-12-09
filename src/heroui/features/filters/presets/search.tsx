import { SearchField, Spinner } from "@heroui/react";
import { useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useMessages } from "@/locales/use-messages.js";
import type { PresetValueProps } from "./types.js";

export function SearchPreset({ label, value, delay, setValue, pending }: PresetValueProps & { label: string; delay: number }) {
  const { messages: { common } } = useMessages();
  const accepted = typeof value === "string" ? value : "";
  const [draft, setDraft] = useState(accepted);
  const send = useDebouncedCallback(setValue, delay);
  useEffect(() => () => send.cancel(), [send]);
  useEffect(() => {
    send.cancel();
    setDraft((text) => text.trim() === accepted ? text : accepted);
  }, [accepted, send]);
  return (
    <SearchField className="tw-record-search" aria-label={label} variant="secondary" value={draft}
      onSubmit={() => { send.cancel(); setValue(draft); }} onChange={(term) => {
        setDraft(term);
        if (delay === 0 || term === "") { send.cancel(); setValue(term); }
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
