import type { FilterValue, TableweavePreset } from "@/table/filters/types.js";

export type PresetValueProps = { pending?: boolean; value?: FilterValue; setValue: (value: FilterValue | undefined) => boolean };
export type DatePresetDefinition = Extract<TableweavePreset<never>, { kind: "date" | "date-range" }>;
