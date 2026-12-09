import type { TableweaveQuery } from "tableweave";
import { presets } from "./data.js";
import type { Dataset, DirectoryMode, PresetId } from "./data.js";

export type Recovery = "ready" | "loading" | "error" | "refreshing" | "refresh-error" | "obsolete" | "obsolete-error" | "denied";
export type Config = {
  mode: "client" | "server"; renderer: "styled" | "headless"; dataset: Dataset;
  locale: "en" | "ar-EG" | "fr-FR"; policy: "accept" | "reject" | "local";
  selection: "all" | "eligible" | "none" | "off"; sort: "off" | "single" | "multi";
  pagination: boolean; filters: boolean; settings: boolean; details: boolean;
  toolbarActions: boolean; rowActions: boolean; bulkActions: boolean; customCells: boolean;
  presets: readonly PresetId[]; directory: DirectoryMode; recovery: Recovery;
  startingSearch: "none" | "no-matches";
};

export const defaults: Config = {
  mode: "client", dataset: "full", renderer: "styled", locale: "en",
  presets: ["status", "search", "region", "planned"], filters: true, sort: "single", pagination: true,
  settings: true, customCells: true, selection: "eligible", details: true, toolbarActions: true, rowActions: true, bulkActions: true,
  policy: "accept", startingSearch: "none", recovery: "ready", directory: "normal",
};

export function effectiveConfig(args: Config): Config {
  return args.mode === "server" ? { ...args, pagination: true, policy: args.policy === "local" ? "accept" : args.policy } : args;
}

export function freshQuery(config = defaults): TableweaveQuery {
  return { builder: { join: "all", rules: [] }, presets: config.presets.includes("status") ? { status: "all" } : {}, sorting: [], pagination: { pageIndex: 0, pageSize: 10 } };
}

export function startingQuery(config: Config): TableweaveQuery {
  const query = freshQuery(config);
  if (config.startingSearch === "no-matches" && config.presets.includes("search") && config.policy !== "local") {
    query.presets = { ...query.presets, search: "unmatched-work-item" };
  }
  return query;
}

export function compatibleQuery(query: TableweaveQuery, config: Config): TableweaveQuery {
  const active = presets.filter(({ id }) => config.presets.includes(id));
  const owned = new Set<string>(active.flatMap((preset): readonly string[] => "fields" in preset ? preset.fields : [preset.field]));
  const rules = config.filters ? query.builder.rules.filter(({ fieldId }) => !owned.has(fieldId)) : [];
  const values = Object.fromEntries(Object.entries(query.presets).filter(([id]) => active.some((preset) => preset.id === id)));
  const removedPresets = Object.keys(values).length !== Object.keys(query.presets).length;
  if (config.presets.includes("status") && values.status === undefined) values.status = "all";
  const sorting = config.sort === "off" ? [] : config.sort === "single" ? query.sorting.slice(0, 1) : query.sorting;
  const resetPage = !config.pagination || rules.length !== query.builder.rules.length || sorting.length !== query.sorting.length
    || removedPresets;
  return { builder: { ...query.builder, rules }, presets: values, sorting,
    pagination: resetPage ? { ...query.pagination, pageIndex: 0 } : query.pagination };
}
