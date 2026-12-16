import type { TableweaveColumn } from "../use-tableweave.js";
import type { DateContext } from "./dates.js";
import { dateOperand, fieldOperators, ids } from "./operators.js";
import type { FilterValue, TableweavePreset, TableweaveQuery } from "./types.js";

export function presetOwnership<T>(presets: readonly TableweavePreset<T>[], columns: readonly TableweaveColumn<T>[]) {
  const targets = new Set<string>();
  const presetIds = new Set<string>();
  for (const preset of presets) {
    if (!preset.id || presetIds.has(preset.id)) throw new Error(`Duplicate or missing preset ID: ${preset.id}.`);
    presetIds.add(preset.id);
    const fields = preset.kind === "search" ? preset.fields : [preset.field];
    if (!fields.length) throw new Error(`Preset ${preset.id} needs a target field.`);
    for (const field of fields) {
      if (targets.has(field) || !columns.some(({ id }) => id === field)) throw new Error(`Unknown or overlapping preset target: ${field}.`);
      targets.add(field);
    }
  }
  return targets;
}

export function defaultPresetValues<T>(presets: readonly TableweavePreset<T>[]) {
  return Object.fromEntries(presets.flatMap((preset) =>
    (preset.kind === "tabs" || preset.kind === "select") && preset.defaultValue !== undefined ? [[preset.id, preset.defaultValue]] : []));
}

// `null` means neutral, `undefined` means invalid input.
export function normalizePreset<T>(preset: TableweavePreset<T>, value: FilterValue): FilterValue | undefined {
  if (value === null) return null;
  switch (preset.kind) {
    case "search": return typeof value === "string" ? value.trim() || null : undefined;
    case "tabs": return typeof value === "string" && preset.options.some(({ id }) => id === value) ? value : undefined;
    case "select": return typeof value === "string" && value ? value : undefined;
    case "multi-select": return Array.isArray(value) && !value.length ? null : ids(value) ? [...new Set(value)].sort() : undefined;
    case "date": case "date-range": return dateOperand(value, preset.kind === "date-range", preset.min, preset.max);
  }
}

export function normalizePresets<T>(presets: readonly TableweavePreset<T>[], values: TableweaveQuery["presets"]) {
  const entries: [string, FilterValue][] = [];
  for (const [id, value] of Object.entries(values)) {
    const preset = presets.find((candidate) => candidate.id === id);
    if (!preset) return;
    const normalized = normalizePreset(preset, value);
    if (normalized === undefined) return;
    if (normalized !== null) entries.push([id, normalized]);
  }
  return Object.fromEntries(entries);
}

export function effectivePresets<T>(presets: readonly TableweavePreset<T>[], values: TableweaveQuery["presets"]) {
  return Object.fromEntries(presets.flatMap((preset) => {
    const value = Object.hasOwn(values, preset.id) ? values[preset.id] : undefined;
    if (value == null) return [];
    if (preset.kind === "tabs" && !preset.options.some((option) => option.id === value && (option.test || option.values?.length))) return [];
    return [[preset.id, preset.kind === "search" && !preset.matches ? (value as string).toLowerCase() : value]];
  }));
}

function overlaps(value: unknown, selected: ReadonlySet<string>) {
  return typeof value === "string" ? selected.has(value) : ids(value) && value.some((id) => selected.has(id));
}

export function compilePresets<T>(presets: readonly TableweavePreset<T>[], values: TableweaveQuery["presets"], columns: readonly TableweaveColumn<T>[], dates: DateContext) {
  return Object.entries(values).map(([id, operand]): ((row: T) => boolean) => {
    const preset = presets.find((candidate) => candidate.id === id)!;
    if (preset.kind === "search") {
      const term = operand as string;
      const accessors = preset.fields.map((field) => columns.find(({ id }) => id === field)!.accessor);
      return (row) => accessors.some((read) => {
        const value = read(row);
        return preset.matches ? preset.matches(value, term, row) : typeof value === "string" && value.toLowerCase().includes(term);
      });
    }
    const { accessor: read, filter } = columns.find(({ id }) => id === preset.field)!;
    if (preset.kind === "tabs") {
      const option = preset.options.find(({ id }) => id === operand)!;
      const selected = new Set(option.values);
      return option.test ? (row) => option.test!(read(row), row) : (row) => overlaps(read(row), selected);
    }
    if (preset.kind === "select" || preset.kind === "multi-select") {
      const selected = new Set(typeof operand === "string" ? [operand] : operand as readonly string[]);
      return (row) => overlaps(read(row), selected);
    }
    const kind = (typeof filter === "object" ? filter.kind : filter) === "date-time" ? "date-time" : "date";
    const test = fieldOperators(kind).find(({ id }) => id === (preset.kind === "date" ? "on" : "between"))!.compile(operand, dates);
    return (row) => test(read(row));
  });
}
