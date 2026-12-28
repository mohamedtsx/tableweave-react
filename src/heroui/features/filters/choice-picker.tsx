import { Spinner } from "@heroui/react";
import { useEffect, useState } from "react";
import type { Choice, ChoiceSource } from "@/table/filters/types.js";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";
import { SearchablePicker } from "@/ui/searchable-picker/picker.js";

const noItems: readonly Choice[] = [];

function choiceLabel(id: string, labels: ReadonlyMap<string, string>, source?: ChoiceSource<string | null>) {
  return source?.items?.find((item) => item.id === id)?.label ?? labels.get(id) ?? id;
}

export function ChoicePicker({ source, selected, showSingleSelection, onNeutral, onMultipleChange, multipleIndicator, choose, labels }: {
  source?: ChoiceSource<string | null>;
  selected: readonly string[];
  showSingleSelection?: boolean;
  onNeutral?: () => void;
  onMultipleChange?: (ids: string[]) => void;
  multipleIndicator?: "checkbox";
  choose: (id: string) => void;
  labels: Map<string, string>;
}) {
  const { messages: { filters: copy, common } } = useMessages();
  const [request, setRequest] = useState<{ search: string; cursor?: string }>({ search: "" });
  const [result, setResult] = useState<{ request: typeof request; items: readonly Choice<string | null>[]; nextCursor?: string; failed?: boolean; load: NonNullable<ChoiceSource<string | null>["load"]> }>();
  const load = source?.load;
  const matching = result && result.load === load && result.request.search === request.search ? result : undefined;
  const current = matching?.request === request ? matching : undefined;
  const loadingMore = !current && request.cursor !== undefined && !!matching;
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    const { search, cursor } = request;
    const priorItems = (previous: typeof result) => cursor !== undefined && previous?.load === load && previous.request.search === search ? previous.items : noItems;
    void Promise.resolve().then(() => {
      if (!controller.signal.aborted) return load({ search, cursor, signal: controller.signal });
    }).then((page) => {
      if (controller.signal.aborted || !page) return;
      setResult((previous) => ({ ...page, request, load,
        items: [...new Map([...priorItems(previous), ...page.items].map((item) => [item.id, item])).values()],
      }));
    }, () => {
      if (!controller.signal.aborted) setResult((previous) => ({ request, load, failed: true,
        items: priorItems(previous),
      }));
    });
    return () => controller.abort();
  }, [load, request]);

  const visible = loadingMore ? matching : current;
  const choices = load ? visible?.items ?? noItems : source?.items ?? noItems;
  // Valid select IDs are nonempty strings. Use an empty key only inside the list.
  const neutral = onNeutral && choices.some(({ id }) => id === null);
  const items = choices.map(({ id, label }) => ({
    id: id ?? "",
    label: load && id !== null && selected.includes(id)
      ? source?.items?.find((item) => item.id === id)?.label ?? label : label,
  }));
  // Wait for the first response before declaring saved choices unavailable.
  // Removing those temporary rows mid-animation can dismiss a nested sheet.
  const unavailable = load && !visible ? [] : selected.filter((id) => !items.some((item) => item.id === id));
  function change(ids: string[]) {
    if (load) for (const item of items) if (ids.includes(item.id)) labels.set(item.id, item.label);
    onMultipleChange?.(ids);
  }
  const message = load && !visible ? <div role="status" className="tw-picker-empty"><Spinner size="sm" aria-hidden="true" />{copy.loadingOptions}</div>
    : current?.failed ? <div className="tw-picker-empty"><span role="alert">{copy.optionsFailed}</span>
      <Button size="sm" variant="secondary" onPress={() => setRequest({ ...request })}>{common.retry}</Button></div> : null;
  return (
    <SearchablePicker label={copy.searchOptions} listLabel={copy.optionsList} items={items}
      selection={onMultipleChange ? { mode: "multiple", ids: selected, onChange: change, indicator: multipleIndicator }
        : showSingleSelection ? { mode: "single", ids: neutral && !selected.length ? [""] : selected } : undefined}
      onChoose={(id) => {
        if (neutral && id === "") return onNeutral();
        const item = items.find((entry) => entry.id === id);
        if (!item) return;
        if (onMultipleChange) change(selected.includes(id) ? selected.filter((key) => key !== id) : [...selected, id]);
        else {
          if (load) labels.set(id, item.label);
          choose(id);
        }
      }}
      onSearch={load ? (search) => setRequest({ search }) : undefined}
      empty={message ? false : <div className="tw-picker-empty" role="status">{copy.noOptions}</div>}
      footer={<>
        {message}
        {unavailable.map((id) => <div className="tw-picker-retained" key={id}>
          <span>{copy.unavailable(choiceLabel(id, labels, source))}</span>
           {onMultipleChange && <Button variant="ghost" size="sm" onPress={() => change(selected.filter((key) => key !== id))}>{common.remove}</Button>}
        </div>)}
        {(loadingMore || (current?.nextCursor !== undefined && current.nextCursor !== request.cursor)) && (
          <Button variant="secondary" size="sm" fullWidth isPending={loadingMore}
            onPress={() => setRequest({ ...request, cursor: current?.nextCursor })}>
            {loadingMore && <Spinner size="sm" aria-hidden="true" />}
            {loadingMore ? copy.loadingOptions : copy.loadMore}
          </Button>
        )}
      </>} />
  );
}

export function displayValue(value: unknown, labels: ReadonlyMap<string, string>, source?: ChoiceSource<string | null>) {
  const display = (entry: unknown) => {
    if (typeof entry === "string" && source) return choiceLabel(entry, labels, source);
    return typeof entry === "object" && entry !== null ? JSON.stringify(entry) : String(entry);
  };
  return Array.isArray(value) ? value.map(display).join(", ") : display(value);
}
