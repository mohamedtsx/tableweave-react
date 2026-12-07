import { Button } from "@heroui/react";
import type { ReactNode } from "react";
import { datasets, directoryModes, presets } from "./data.js";
import type { Config } from "./config.js";

export function Select<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void;
}) {
  return <label className="lab-field"><span>{label}</span><select value={value} onChange={(event) => {
    const current = options.find(([id]) => id === event.currentTarget.value);
    if (current) onChange(current[0]);
  }}>{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>;
}

function Toggle({ label, checked, change }: { label: string; checked: boolean; change: (enabled: boolean) => void }) {
  return <label className="lab-toggle"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => change(event.currentTarget.checked)} /></label>;
}

function Group({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return <details className="lab-group" open={open}><summary>{title}</summary><div className="lab-fields">{children}</div></details>;
}

const datasetOptions = ["Project work · 48 records", "Compact · 6 records", "Missing values · 9 records", "Empty dataset"];
const directoryOptions = ["Paged results", "Slow response", "Fail until changed", "No options", "Out-of-order responses"];

export function Controls({ config, update, clearQuery, restore, jumpToNoMatches }: {
  config: Config; update: (patch: Partial<Config>) => void; clearQuery: () => void; restore: () => void; jumpToNoMatches: () => void;
}) {
  const feature = (label: string, key: "pagination" | "filters" | "settings" | "details" | "rowActions" | "toolbarActions" | "bulkActions" | "customCells") =>
    <Toggle label={label} checked={config[key]} change={(enabled) => update({ [key]: enabled })} />;
  return <aside className="lab-controls" aria-label="Playground controls">
    <h2>Controls</h2>
    <Group title="Table setup" open>
      <Select label="Data mode" value={config.mode} onChange={(mode) => update({ mode })} options={[["client", "Client"], ["server", "Server simulation"]]} />
      <Select label="Renderer" value={config.renderer} onChange={(renderer) => update({ renderer })} options={[["styled", "HeroUI"], ["headless", "Native HTML"]]} />
      <Select label="Dataset" value={config.dataset} onChange={(dataset) => update({ dataset })} options={datasets.map((value, i) => [value, datasetOptions[i]] as const)} />
      <Select label="Table language" value={config.locale} onChange={(locale) => update({ locale })} options={[["en", "English"], ["ar-EG", "Arabic · RTL"], ["fr-FR", "French · English fallback"]]} />
      <Select label="Query updates" value={config.policy} onChange={(policy) => update({ policy })}
        options={config.mode === "client" ? [["accept", "App accepts"], ["reject", "App rejects"], ["local", "Controller owns query"]] : [["accept", "App accepts"], ["reject", "App rejects"]]} />
    </Group>
    <Group title="Table features">
      <Select label="Sorting" value={config.sort} onChange={(sort) => update({ sort })} options={[["single", "Single sort"], ["multi", "Multi-sort"], ["off", "Off"]]} />
      <Select label="Selection" value={config.selection} onChange={(selection) => update({ selection })}
        options={[["eligible", "Exclude blocked rows"], ["all", "All rows eligible"], ["none", "No rows eligible"], ["off", "Off"]]} />
      {config.mode === "client" && feature("Pagination", "pagination")}
      {feature("Filter builder", "filters")}{feature("Settings menu", "settings")}{feature("Details drawer", "details")}
      {feature("Custom cells", "customCells")}{feature("Toolbar actions", "toolbarActions")}{feature("Row actions", "rowActions")}{feature("Bulk actions", "bulkActions")}
    </Group>
    <Group title="Preset filters">
      {presets.map(({ id, label }) => <Toggle key={id} label={label} checked={config.presets.includes(id)}
        change={(checked) => update({ presets: checked ? [...config.presets, id] : config.presets.filter((preset) => id !== preset) })} />)}
      <p>Enabled presets own their fields. Turn one off to use its field in the builder.</p>
    </Group>
    <Group title="Recovery & requests">
      <Select label="Table state" value={config.recovery} onChange={(recovery) => update({ recovery })} options={[
        ["ready", "Ready"], ["loading", "Initial loading"], ["error", "Initial error"], ["refreshing", "Same-query refresh"],
        ["refresh-error", "Same-query refresh error"], ["obsolete", "Hold previous results"], ["obsolete-error", "Failed update · obsolete results"], ["denied", "Scope revoked"],
      ]} />
      <Select label="Assignee directory" value={config.directory} onChange={(directory) => update({ directory })}
        options={directoryModes.map((value, i) => [value, directoryOptions[i]] as const)} />
      <p>Use <strong>Filters → Assignee → is</strong> to inspect async choices. Change failure to paged results before Retry.</p>
      {config.recovery !== "ready" && <Button size="sm" variant="secondary" onPress={restore}>{config.recovery === "denied" ? "Restore scope" : "Show latest results"}</Button>}
      <Button size="sm" variant="secondary" onPress={jumpToNoMatches}>Apply a zero-match search</Button>
    </Group>
    <Button size="sm" variant="ghost" onPress={clearQuery}>Clear query</Button>
  </aside>;
}
