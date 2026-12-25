import { useMessages } from "@/locales/use-messages.js";
import type { TableweaveBuilder } from "@/table/filters/builder.js";
import type { TableweavePreset } from "@/table/filters/types.js";
import { DatePreset } from "./date.js";
import { DateRangePreset } from "./date-range.js";
import { MultiSelectPreset } from "./multi-select.js";
import { SearchPreset } from "./search.js";
import { SelectPreset } from "./select.js";
import { TabsPreset } from "./tabs.js";
import type { PresetValueProps } from "./types.js";

type SummaryCounts = Record<"select" | "multi-select" | "date" | "date-range", number>;

// Tabs separate groups of fields. CSS wraps each group in configured order.
function presetRows<T>(presets: TableweavePreset<T>[]) {
  const rows: TableweavePreset<T>[][] = [];
  for (const preset of presets) {
    const last = rows.at(-1);
    if (!last || last[0].kind === "tabs" || preset.kind === "tabs") rows.push([preset]);
    else last.push(preset);
  }
  return rows;
}

export function Presets<T>({ builder, presets, resultsId, pendingPreset, pendingCovered }: {
  builder: TableweaveBuilder<T>; presets: TableweavePreset<T>[]; resultsId: string;
  pendingPreset?: string; pendingCovered: boolean;
}) {
  const { messages: { filters } } = useMessages();
  const summaryCounts: SummaryCounts = { select: 0, "multi-select": 0, date: 0, "date-range": 0 };
  for (const { kind } of presets) {
    if (kind !== "search" && kind !== "tabs") summaryCounts[kind]++;
  }
  return <div className="tw-presets" role="group" aria-label={filters.presets}>
    {presetRows(presets).map((row) => (
      <div key={row[0].id} className="tw-preset-grid">
        {row.map((preset) => (
          <div key={preset.id} data-tw-preset={preset.kind} data-pending={preset.id === pendingPreset || undefined}>
            <Preset preset={preset} resultsId={resultsId} summaryCounts={summaryCounts} pending={preset.id === pendingPreset && !pendingCovered}
              value={Object.hasOwn(builder.values, preset.id) ? builder.values[preset.id] : undefined}
              setValue={(value) => builder.setPreset(preset.id, value)} />
          </div>
        ))}
      </div>
    ))}
  </div>;
}

function Preset<T>({ preset, resultsId, summaryCounts, ...valueProps }: PresetValueProps & {
  preset: TableweavePreset<T>; resultsId: string; summaryCounts: SummaryCounts;
}) {
  switch (preset.kind) {
    case "search": return <SearchPreset label={preset.label} delay={preset.debounce ?? 300} {...valueProps} />;
    case "tabs": return <TabsPreset preset={preset} resultsId={resultsId} {...valueProps} />;
    case "select": return <SelectPreset label={preset.label} choices={preset.choices} showLabel={summaryCounts[preset.kind] > 1} {...valueProps} />;
    case "multi-select": return <MultiSelectPreset label={preset.label} choices={preset.choices} showLabel={summaryCounts[preset.kind] > 1} {...valueProps} />;
    case "date": return <DatePreset preset={preset} showLabel={summaryCounts[preset.kind] > 1} {...valueProps} />;
    case "date-range": return <DateRangePreset preset={preset} showLabel={summaryCounts[preset.kind] > 1} {...valueProps} />;
  }
}
