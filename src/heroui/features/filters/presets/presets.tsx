import { useMessages } from "@/locales/use-messages.js";
import type { TableweaveBuilder } from "@/table/filters/builder.js";
import type { TableweavePreset } from "@/table/filters/types.js";
import { RefreshIndicator } from "../../recovery/recovery.js";
import { DatePreset } from "./date.js";
import { DateRangePreset } from "./date-range.js";
import { MultiSelectPreset } from "./multi-select.js";
import { SearchPreset } from "./search.js";
import { SelectPreset } from "./select.js";
import { TabsPreset } from "./tabs.js";
import type { PresetValueProps } from "./types.js";

type SummaryCounts = Record<"select" | "multi-select" | "date" | "date-range", number>;

export function Presets<T>({ builder, resultsId, pendingPreset, pendingAtEnd }: {
  builder: TableweaveBuilder<T>; resultsId: string; pendingPreset?: string; pendingAtEnd: boolean;
}) {
  const { messages: { filters } } = useMessages();
  const presets = builder.presets.filter((preset) => preset.kind !== "tabs" || preset.options.length > 0);
  const presetWithTrailingSlot = presets.some((preset) => preset.kind === "tabs") ? presets.at(-1) : undefined;
  const summaryCounts: SummaryCounts = { select: 0, "multi-select": 0, date: 0, "date-range": 0 };
  for (const { kind } of presets) {
    if (kind !== "search" && kind !== "tabs") summaryCounts[kind]++;
  }
  return <div className="tw-presets" role={presets.length ? "group" : undefined} aria-label={presets.length ? filters.presets : undefined}>
    {presets.map((preset) => {
      const hasTrailingSlot = preset === presetWithTrailingSlot;
      return (
        <div key={preset.id} className={hasTrailingSlot ? "tw-refresh-control" : undefined} data-tw-preset
          data-pending={preset.id === pendingPreset || undefined} data-preset-end-progress={hasTrailingSlot && pendingAtEnd || undefined}>
          <Preset preset={preset} resultsId={resultsId} summaryCounts={summaryCounts} pending={preset.id === pendingPreset}
            value={Object.hasOwn(builder.values, preset.id) ? builder.values[preset.id] : undefined} setValue={(value) => builder.setPreset(preset.id, value)} />
          {hasTrailingSlot && <RefreshIndicator active={pendingAtEnd} />}
        </div>
      );
    })}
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
