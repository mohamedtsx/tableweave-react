import { Button, Spinner } from "@heroui/react";
import { useEffect, useState } from "react";
import type { Choice, ChoiceSource } from "@/table/filters/types.js";
import { useMessages } from "@/locales/use-messages.js";
import { SearchablePicker } from "@/ui/searchable-picker/picker.js";

const noItems: readonly Choice[] = [];

export function ChoicePicker({ source, selected, showSingleSelection, neutral, onMultipleChange, multipleIndicator, choose, labels }: {
  source?: ChoiceSource;
  selected: readonly string[];
  showSingleSelection?: boolean;
  neutral?: { label: string; choose: () => void };
  onMultipleChange?: (ids: string[]) => void;
  multipleIndicator?: "checkbox";
  choose: (id: string) => void;
  labels: Map<string, string>;
}) {
  const { messages: { filters: copy, common } } = useMessages();
  const [request, setRequest] = useState<{ search: string; cursor?: string }>({ search: "" });
  const [result, setResult] = useState<{ request: typeof request; items: readonly Choice[]; nextCursor?: string; failed?: boolean; load: NonNullable<ChoiceSource["load"]> }>();
  const load = source?.load;
  const current = result?.load === load && result?.request === request ? result : undefined;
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

  const items = load ? current?.items ?? noItems : source?.items ?? noItems;
  const unavailable = selected.filter((id) => !items.some((item) => item.id === id));
  function change(ids: string[]) {
    for (const item of items) if (ids.includes(item.id)) labels.set(item.id, item.label);
    onMultipleChange?.(ids);
  }
  const message = load && !current ? <div role="status" className="tw-picker-empty"><Spinner size="sm" aria-hidden="true" />{copy.loadingOptions}</div>
    : current?.failed ? <div className="tw-picker-empty"><span role="alert">{copy.optionsFailed}</span>
      <Button size="sm" variant="secondary" onPress={() => setRequest({ ...request })}>{common.retry}</Button></div> : null;
  return (
    <SearchablePicker label={copy.searchOptions} listLabel={copy.optionsList} items={items}
      selection={onMultipleChange ? { mode: "multiple", ids: selected, onChange: change, indicator: multipleIndicator }
        : showSingleSelection || neutral ? { mode: "single", ids: selected, neutral } : undefined}
      onChoose={(id) => {
        const item = items.find((entry) => entry.id === id);
        if (!item) return;
        if (onMultipleChange) change(selected.includes(id) ? selected.filter((key) => key !== id) : [...selected, id]);
        else { labels.set(id, item.label); choose(id); }
      }}
      onSearch={load ? (search) => setRequest({ search }) : undefined}
      empty={message ? false : <div className="tw-picker-empty" role="status">{copy.noOptions}</div>}
      footer={<>
        {message}
        {unavailable.map((id) => <div className="tw-picker-retained" key={id}>
          <span>{copy.unavailable(labels.get(id) ?? source?.items?.find((item) => item.id === id)?.label ?? id)}</span>
           {onMultipleChange && <Button variant="ghost" size="sm" onPress={() => change(selected.filter((key) => key !== id))}>{common.remove}</Button>}
        </div>)}
        {current?.nextCursor !== undefined && current.nextCursor !== request.cursor && <Button variant="secondary" size="sm" fullWidth onPress={() => setRequest({ ...request, cursor: current.nextCursor })}>{copy.loadMore}</Button>}
      </>} />
  );
}

export function displayValue(value: unknown, labels: ReadonlyMap<string, string>, source?: ChoiceSource) {
  const display = (entry: unknown) => {
    if (typeof entry === "string" && source) return labels.get(entry) ?? source.items?.find(({ id }) => id === entry)?.label ?? entry;
    return typeof entry === "object" && entry !== null ? JSON.stringify(entry) : String(entry);
  };
  return Array.isArray(value) ? value.map(display).join(", ") : display(value);
}
