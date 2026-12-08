import { Tabs } from "@heroui/react";
import type { TableweavePreset } from "@/table/filters/types.js";
import type { PresetValueProps } from "./types.js";

export function TabsPreset<T>({ preset, resultsId, value, setValue }: PresetValueProps & {
  preset: Extract<TableweavePreset<T>, { kind: "tabs" }>;
  resultsId: string;
}) {
  if (preset.options.length === 0) return null;
  // Tab option IDs are strings. A numeric key keeps an unset query from selecting the first tab.
  const selectedKey = typeof value === "string" ? value : -1;
  return (
    <Tabs selectedKey={selectedKey} keyboardActivation="manual" onSelectionChange={(key) => {
      if (typeof key === "string") setValue(key);
    }}>
      <Tabs.ListContainer>
        <Tabs.List aria-label={preset.label}>
          {preset.options.map(({ id, label, count }) => (
            <Tabs.Tab className="tw-preset-tab" id={id} key={id} render={(props) => "href" in props
              ? <a {...props} aria-controls={resultsId} />
              : <div {...props} aria-controls={resultsId} />}>
              <Tabs.Indicator />
              {label}{count === undefined ? "" : ` (${count})`}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}
