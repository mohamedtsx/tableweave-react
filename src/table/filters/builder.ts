import type { Table } from "@tanstack/react-table";
import type { TableweaveColumn } from "../use-tableweave.js";
import type { DateContext } from "./dates.js";
import { fieldOperators, normalizeOperand } from "./operators.js";
import type { Operator } from "./operators.js";
import type { BuilderQuery, ChoiceSource, FilterKind, FilterValue, TableweavePreset, TableweaveQuery } from "./types.js";

export type BuilderField = { id: string; label: string; kind: FilterKind; operators: readonly Operator[]; choices?: ChoiceSource };
export interface TableweaveBuilder<T> {
  fields: readonly BuilderField[];
  enabled: boolean;
  dates: DateContext;
  query: BuilderQuery;
  apply: (query: BuilderQuery) => boolean;
  presets: readonly TableweavePreset<T>[];
  values: TableweaveQuery["presets"];
  setPreset: (id: string, value: FilterValue | undefined) => boolean;
}

const builderKey = Symbol("tableweave.builder");
export const builderMeta = <T,>(builder: TableweaveBuilder<T>) => ({ [builderKey]: builder });
export function getTableweaveBuilder<T>(table: Table<T>): TableweaveBuilder<T> | undefined {
  return (table.options.meta as { [builderKey]?: TableweaveBuilder<T> } | undefined)?.[builderKey];
}

export function builderFields<T>(columns: readonly TableweaveColumn<T>[], owned: ReadonlySet<string>) {
  return columns.flatMap(({ id, header, filter }): BuilderField[] => {
    if (!filter || owned.has(id)) return [];
    const definition = typeof filter === "string" ? { kind: filter } : filter;
    const all = fieldOperators(definition.kind, definition.customOperators);
    const known = new Map(all.map((operator) => [operator.id, operator]));
    if (known.size !== all.length || all.some(({ id }) => !id)) throw new Error(`Duplicate or invalid operators for ${id}.`);
    const operators = definition.operators ? [...new Set(definition.operators)].map((operator) => {
      const entry = known.get(operator);
      if (!entry) throw new Error(`Unknown operator ${operator} for ${id}.`);
      return entry;
    }) : all;
    return operators.length ? [{ id, label: header, kind: definition.kind, operators, choices: definition.choices }] : [];
  });
}

export function normalizeBuilder(query: BuilderQuery, fields: readonly BuilderField[], dates: DateContext): BuilderQuery | undefined {
  if (query.join !== "all" && query.join !== "any") return;
  const seen = new Set<string>();
  const rules: BuilderQuery["rules"][number][] = [];
  for (const rule of query.rules) {
    const operator = fields.find(({ id }) => id === rule.fieldId)?.operators.find(({ id }) => id === rule.operator);
    if (!rule.id || seen.has(rule.id) || !operator) return;
    seen.add(rule.id);
    const value = normalizeOperand(operator, rule.value, dates);
    if (operator.editor === "none" ? rule.value !== undefined : value === undefined) return;
    rules.push({ id: rule.id, fieldId: rule.fieldId, operator: rule.operator, ...(value === undefined ? {} : { value }) });
  }
  return { join: query.join, rules };
}

type Clause = [field: string, operator: string, value?: FilterValue];
export const stableJson = (value: unknown) => JSON.stringify(value, (_key, entry) => entry && typeof entry === "object" && !Array.isArray(entry)
  ? Object.fromEntries(Object.keys(entry).sort().map((key) => [key, entry[key]])) : entry);

export function builderKeyFor(query: BuilderQuery, fields: readonly BuilderField[]) {
  const unique = new Set(query.rules.map(({ fieldId, operator, value }) => {
    const editor = fields.find(({ id }) => id === fieldId)?.operators.find(({ id }) => id === operator)?.editor;
    const clause: Clause = [fieldId, operator];
    if (value !== undefined) clause.push(editor === "text" && typeof value === "string" ? value.toLowerCase() : value);
    return stableJson(clause);
  }));
  return JSON.stringify([unique.size > 1 ? query.join : "all", [...unique].sort()]);
}

export function compileBuilder<T>(key: string, fields: readonly BuilderField[], columns: readonly TableweaveColumn<T>[], dates: DateContext) {
  const [join, entries] = JSON.parse(key) as [BuilderQuery["join"], string[]];
  if (!entries.length) return;
  const rules = entries.map((entry) => {
    const [field, id, value] = JSON.parse(entry) as Clause;
    const test = fields.find((candidate) => candidate.id === field)!.operators.find((operator) => operator.id === id)!.compile(value, dates);
    const read = columns.find(({ id }) => field === id)!.accessor;
    return (row: T) => test(read(row));
  });
  return (row: T) => join === "all" ? rules.every((rule) => rule(row)) : rules.some((rule) => rule(row));
}
