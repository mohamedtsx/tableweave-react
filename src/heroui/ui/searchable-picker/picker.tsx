import { Checkbox, ListBox, SearchField } from "@heroui/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { useMessages } from "@/locales/use-messages.js";

export function SearchablePicker({ label, listLabel, items, onChoose, onSearch, selection, empty, footer, autoFocus = true }: {
  label: string;
  autoFocus?: boolean;
  listLabel: string;
  items: readonly { id: string; label: string }[];
  onChoose: (id: string) => void;
  onSearch?: (term: string) => void;
  selection?: { mode: "single"; ids: readonly string[] } | { mode: "multiple"; ids: readonly string[]; onChange: (ids: string[]) => void; indicator?: "checkbox" };
  empty?: ReactNode;
  footer?: ReactNode;
}) {
  const { messages: { common } } = useMessages();
  const [term, setTerm] = useState("");
  const termKey = term.trim().toLocaleLowerCase();
  const matches = onSearch ? items : items.filter((item) => item.label.toLocaleLowerCase().includes(termKey));
  const checkboxes = selection?.mode === "multiple" && selection.indicator === "checkbox";
  return (
    <div className="tw-picker">
      <SearchField aria-label={label} variant="secondary" value={term} onChange={(value) => { setTerm(value); onSearch?.(value); }}
        onSubmit={() => { if (matches.length === 1) onChoose(matches[0].id); }}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input autoFocus={autoFocus} className="tw-picker-input" placeholder={`${label}…`} />
          <SearchField.ClearButton aria-label={common.clearSearch} />
        </SearchField.Group>
      </SearchField>
      {matches.length > 0 || empty === undefined ? (
        <ListBox aria-label={listLabel} onAction={selection ? undefined : (key) => onChoose(String(key))}
          renderEmptyState={() => items.length ? common.noMatches : common.noFields}
          selectionMode={selection?.mode ?? "none"} selectedKeys={selection?.ids}
          escapeKeyBehavior="none"
          disallowEmptySelection={selection?.mode === "single"}
          onSelectionChange={selection ? (keys) => {
            if (selection.mode === "single") {
              const match = keys === "all" ? undefined : matches.find(({ id }) => keys.has(id));
              if (match) onChoose(match.id);
              return;
            }
            const visibleIds = new Set(matches.map(({ id }) => id));
            selection.onChange([
              ...selection.ids.filter((id) => !visibleIds.has(id)),
              ...matches.filter(({ id }) => keys === "all" || keys.has(id)).map(({ id }) => id),
            ]);
          } : undefined}>
          {matches.map(({ id, label }) => <ListBox.Item key={id} id={id} textValue={label}>
            {({ isSelected }) => <>
              {/* Omit Checkbox.Content so the option is the only interactive control. */}
              {checkboxes && <div aria-hidden="true">
                <Checkbox variant="secondary" isSelected={isSelected}>
                  <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
                </Checkbox>
              </div>}
              {label}
              {!checkboxes && <ListBox.ItemIndicator />}
            </>}
          </ListBox.Item>)}
        </ListBox>
      ) : empty}
      {footer}
    </div>
  );
}
