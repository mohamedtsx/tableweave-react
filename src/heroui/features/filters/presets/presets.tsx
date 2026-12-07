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

export function Presets<T>({ builder, resultsId }: { builder: TableweaveBuilder<T>; resultsId: string }) {
  const { messages: { filters } } = useMessages();
  const dateCounts = { date: 0, "date-range": 0 };
  for (const { kind } of builder.presets) {
    if (kind === "date" || kind === "date-range") dateCounts[kind]++;
  }
  return <div className="tw-presets" role="group" aria-label={filters.presets}>
    {builder.presets.map((preset) => (
      <div key={preset.id} data-tw-preset>
        <Preset preset={preset} resultsId={resultsId} dateCounts={dateCounts} value={Object.hasOwn(builder.values, preset.id) ? builder.values[preset.id] : undefined}
          setValue={(value) => builder.setPreset(preset.id, value)} />
      </div>
    ))}
  </div>;
}

function Preset<T>({ preset, resultsId, dateCounts, ...valueProps }: PresetValueProps & {
  preset: TableweavePreset<T>; resultsId: string; dateCounts: Record<"date" | "date-range", number>;
}) {
  switch (preset.kind) {
    case "search": return <SearchPreset label={preset.label} delay={preset.debounce ?? 300} {...valueProps} />;
    case "tabs": return <TabsPreset preset={preset} resultsId={resultsId} {...valueProps} />;
    case "select": return <SelectPreset label={preset.label} choices={preset.choices} {...valueProps} />;
    case "multi-select": return <MultiSelectPreset label={preset.label} choices={preset.choices} {...valueProps} />;
    case "date": return <DatePreset preset={preset} showLabel={dateCounts.date > 1} {...valueProps} />;
    case "date-range": return <DateRangePreset preset={preset} showLabel={dateCounts["date-range"] > 1} {...valueProps} />;
  }
}
