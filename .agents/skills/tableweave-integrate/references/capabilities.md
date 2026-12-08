# Tableweave capability map

Published baseline: npm `tableweave@0.1.0`. The skill itself is still in internal preview. Inspect the app's resolved package, lockfile, and public declarations before offering features: a repo build or local tarball can have the same version number as the npm package and different capabilities. Refresh this map when the published baseline changes. Never import private source to fill a gap.

## Version-specific capabilities

- **Date cell formatters:** `formatDate`, `formatDateRange`, and `formatTimestamp` exist on `develop`, not in the published `0.1.0` package. Use them only when the installed root entry exports them. Otherwise reuse the app's formatters. Keep date-only values distinct from timestamps and preserve the raw accessor for sorting and filtering.
- **Settings → Layout:** The cell no-wrap and vertical separator toggles exist on `develop`, not in published `0.1.0`. Verify the installed styled renderer before offering them. When available, these are presentation settings, not query options or headless props.

## Model and styled renderer

- `tableweave` exports `useTableweave`, `getTableweavePage`, `getTableweaveBuilder` and types including `TableweaveColumn<T>`, `TableweaveQuery`, `TableweavePage<T>`, `FilterDefinition` and `TableweavePreset<T>`. React and React DOM 19 are peers; this entry is CSS-free. The styled entry `tableweave/heroui` exports `DataTable`, `DataTableProps<T>`, `TableRecovery`, `BulkSelection<T>`, and row/details context types. Styled peers at this baseline: `@heroui/react` and `@heroui/styles` `^3.2.8`, Tailwind `^4`. Import `tableweave/heroui.css` after the app's Tailwind and HeroUI styles. Use headless only when the app intends to render and implement its own interaction UI.
- A column has `id`, string `header`, `accessor(row)` and optional `cell(row)`, `sortable`, `filter`. Keep a raw semantic accessor separate from formatted cells. Use stable unique nonblank string `row.id` or explicit `getRowId`; never use indexes. First data column is the row header and is locked in Settings. Flat columns only; there is no reorder, grouped headers or styled prop for arbitrary locked or initially hidden columns.
- Client mode takes the complete `rows` and `columns`. Set `initialPageSize` to enable client paging, even with controlled intent; omit it for no client pager. `initialBuilder` is optional. `TableweaveQuery` contains `builder`, `presets`, `sorting` and zero-based `pagination`. When controlling it, supply `query` and `onQueryChange` together. Only the query supplied back is accepted. Effective filters reset page and clear selection; sort/size reset page and retain selection; paging and visibility retain selection. URL changes initiated by the app must express the intended page explicitly.
- Server mode takes `columns`, top-level `query` / `onQueryChange`, and `server: { page }`, not `rows` or client initial options. A `TableweavePage<T>` has `rows`, `rowCount`, and actual `pagination: { pageIndex, pageSize }`. `undefined` means no snapshot, not an empty result. Query is requested intent; `getTableweavePage(table)` reads displayed facts. No automatic fetch or local reprocessing of server pages. Requires a known total and page index; no cursor-only table mode.
- Sort is opt-in per field (`sortable: true`), via the toolbar, not a header click. Single by default, ordered multi-sort with `multiSort: true`. `showSettings` enables the combined visibility/load-limit UI, with stock choices 10/25/50/100; no styled visibility-only switch. Omit it for fixed-size server paging (such as 20). Do not mount another pager on the same flow.

## Filters and presets

The six preset kinds are `search` (multiple `fields`, optional `debounce` and `matches`), `tabs` (one `field`, `options`, optional `defaultValue`), `select`, `multi-select` (one `field` and `choices`), `date` and `date-range` (one `field`, optional bounds/shortcuts). Presets combine with AND. Every declared target is reserved even when the preset is inactive; don't overlap targets or put them in the builder. Search matches across its declared fields, not the picker's option search. Choices use stable string IDs and labels, not display labels as operands.

Declare `filter` on a column as a semantic kind or `{ kind, operators?, customOperators?, choices? }`. Flat `join: "all" | "any"` and stable separate rule IDs allow independent rules on the same field. Each rule is `{ id, fieldId, operator, value? }`. Don't invent operator IDs from labels; verify the installed revision. The current map is:

| Kind | IDs by editor (`empty` / `not-empty` also available for all kinds) |
| --- | --- |
| `text` | text: `contains`, `not-contains`, `is`, `is-not`, `starts`, `not-starts`, `ends`, `not-ends` |
| `number` | number: `eq`, `neq`, `gt`, `lte`, `gte`, `lt`; number range: `between`, `not-between` |
| `choice`, `entity` | single choice or entity: `is`, `is-not`; multiple choice: `any-of`, `none-of` |
| `collection` | multiple choice: `any-of`, `none-of`, `all-of`, `not-all` |
| `boolean` | boolean editor: `is`; no input: `true`, `false` |
| `date`, `date-time` | date: `on`, `not-on`, `before`, `on-or-before`, `after`, `on-or-after`; date range: `between`, `not-between`; relative date: `relative` |
| `custom` | configured custom editor or no input; see the custom operator contract |

- `ChoiceSource` supports `items` and/or `load({ search, cursor?, signal }) → Promise<{ items, nextCursor? }>`. Reuse authorized app queries and pass the signal; distinguish choice paging and retry from record paging and retry. In server mode each exposed filter, including custom filters, needs equivalent service semantics and validation.
- A `CustomOperator` requires `id`, `label`, `test`; may have `inverse`. Use `editor: "none"` or `editor: "custom"` with `normalize` and `render({ value, onChange })`. Keep the predicate and idempotent normalization pure and all operands serializable. Negation uses a configured inverse, not generic NOT. Missing values generally fail ordinary positive and negative comparisons; `0` and `false` are present. Use explicit empty operators and verify malformed values rather than assuming all invalid values count as empty.
- Date-only accessors use `YYYY-MM-DD`; date-time accepts a `Date` or an ISO instant with offset. Date operands are calendar days or an ordered pair of days. Instant day windows use half-open bounds across DST in the business zone. `dates` accepts `timeZone`, `now` and `relative`; set them deliberately when they affect semantics. No midnight refresh is scheduled. App/server and display locale are separate from business timezone.

## Actions, recovery, and language

- `selectable: true` or an eligibility predicate opts in. Header select-all touches only eligible displayed rows; off-page IDs remain. `bulkActions({ ids, rows, busy, clear })` supplies IDs plus only loaded selected objects. `rowActions({ id, row, busy })`, `toolbarActions`, and `details: { title?, render, actions? }` are app slots, not permissions. Details is an explicit button, a logical-end desktop drawer, fullscreen narrow, and closes when the record disappears or becomes obsolete. Use `label` and, where helpful, `getRowLabel` for meaningful names.
- `recovery` supports `loading`, `error`, `empty`, `no-results`, `refreshing`, and `refresh-error`; errors/empty variants can have an app callback where its type permits. Blocking recovery hides stale rows and totals. Retained obsolete pages keep their range but block paging and record actions and don't allow changing row selection; explicit Clear selection can remain. The app must withhold private data and discard scoped UI on access loss, not merely disable controls.
- Styled controls inherit app theme/font and HeroUI/React Aria `I18nProvider`; layout follows document `dir`. Arabic tags use Arabic; all other tags use English. Built-in digits are `0–9`, including dates. App owns labels, cells, choice names and custom messages/formatting. Locale changes alone should not alter request identity or reset query or selection. No custom catalog or per-table locale prop.
- Do not promise nested filters, virtualization, built-in export, dataset-wide select-all, auto-persisted URL/storage, bespoke renderer hooks, or broad SSR/browser support. Reuse a suitable app extension point, scope a separate supported alternative, or defer. Don't patch vendor components.
