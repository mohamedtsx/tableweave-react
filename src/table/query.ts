import { builderKeyFor, normalizeBuilder, stableJson } from "./filters/builder.js";
import type { BuilderField } from "./filters/builder.js";
import type { DateContext } from "./filters/dates.js";
import { effectivePresets, normalizePresets } from "./filters/presets.js";
import type { TableweavePreset, TableweaveQuery } from "./filters/types.js";

type QueryConfig<T> = {
  fields: readonly BuilderField[];
  dates: DateContext;
  presets: readonly TableweavePreset<T>[];
  sortable: ReadonlySet<string>;
  multiSort: boolean;
};

export function normalizeQuery<T>(query: TableweaveQuery, { fields, dates, presets, sortable, multiSort }: QueryConfig<T>): TableweaveQuery | undefined {
  const { pageIndex, pageSize } = query.pagination;
  if (!Number.isSafeInteger(pageIndex) || pageIndex < 0 || !Number.isSafeInteger(pageSize) || pageSize < 1) return;
  if ((!multiSort && query.sorting.length > 1) || new Set(query.sorting.map(({ id }) => id)).size !== query.sorting.length
    || query.sorting.some(({ id, desc }) => typeof desc !== "boolean" || !sortable.has(id))) return;
  const builder = normalizeBuilder(query.builder, fields, dates);
  const values = normalizePresets(presets, query.presets);
  if (builder && values) return { ...query, builder, presets: values };
}

export function criteriaKeys<T>(query: TableweaveQuery, fields: readonly BuilderField[], presets: readonly TableweavePreset<T>[]) {
  return { builder: builderKeyFor(query.builder, fields), presets: stableJson(effectivePresets(presets, query.presets)) };
}

export function transitionQuery<T>(current: TableweaveQuery, draft: TableweaveQuery, config: QueryConfig<T>, currentKeys: ReturnType<typeof criteriaKeys<T>>) {
  const next = normalizeQuery(draft, config);
  if (!next) return;
  const keys = criteriaKeys(next, config.fields, config.presets);
  const resetPage = keys.builder !== currentKeys.builder || keys.presets !== currentKeys.presets
    || current.pagination.pageSize !== next.pagination.pageSize || stableJson(current.sorting) !== stableJson(next.sorting);
  const accepted = resetPage ? { ...next, pagination: { ...next.pagination, pageIndex: 0 } } : next;
  return stableJson(accepted) === stableJson(current) ? current : accepted;
}
