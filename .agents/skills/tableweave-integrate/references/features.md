# Tableweave features

This internal preview covers several builds. Check the [installed capabilities](#version-specific-capabilities) before offering features. Never import private source to fill a gap.

## Feature-domain tree

Use this inventory to find candidates, not as a list of defaults or a questionnaire. **[Styled]** means the UI ships with the HeroUI entry; headless consumers render their own controls. **[App]** means the consumer supplies the behavior, content, or data. **[0.1.1]** marks a feature present in the reviewed `0.1.1` package but absent in `0.1.0`. The Playground's simulator, state inspector, and example actions aren't package features.

```text
Tableweave
├─ 01 Table definition and rendering
│  ├─ CSS-free headless model or [Styled] HeroUI grid
│  ├─ Typed flat columns, stable field and row IDs, semantic accessors
│  ├─ [App] Custom cells: status, money, supporting text, localized dates
│  └─ [0.1.1] Date-only, date-range, and timestamp formatting helpers
├─ 02 Table composition and tool regions [Styled]
│  ├─ Toolbar: preset filters, Filters/Sort, Settings, app toolbar actions
│  ├─ Filter-builder band; compact toolbar and phone sheets where supported
│  ├─ Table or optional Gallery with [App] card content where supported
│  └─ Shared results, recovery and pager
├─ 03 Filtering and query composition
│  ├─ Record search across configured fields; debounce and custom matching
│  ├─ Tabs: neutral option, default tab, optional app-supplied counts
│  ├─ Single-choice and multi-choice dropdown presets
│  ├─ Single-date and date-range presets: bounds and calendar shortcuts
│  ├─ Exclusive field ownership; presets combine with AND and with the builder
│  └─ Flat Match all/any; same-field rules; [Styled] edit, duplicate, negate via inverse,
│     remove, and builder-only Clear
├─ 04 Operators, editors, and choices
│  ├─ Text, number, number range, and Boolean editors
│  ├─ Single choice, multiple choice, and entity editors
│  ├─ Date, date range, and relative date editors
│  ├─ Custom editor and no-input operators (e.g. empty/not empty)
│  ├─ [App] Static or async choices: stable IDs, search, optional cursor, cancellation
│  └─ Operand validation and draft vs. applied values; explicit calendar/timezone rules
├─ 05 Sorting
│  ├─ Opt in per field; single sort by default or ordered multi-sort
│  ├─ [Styled] Searchable toolbar picker, direction, and per-rule removal
│  └─ [Styled] Headers report direction and rank; they don't trigger sorting
├─ 06 Settings and column visibility [Styled]
│  ├─ Shown columns; first data column stays visible
│  ├─ Load limit: 10/25/50/100 when paginated; part of the same Settings menu
│  ├─ [0.1.1] Layout: keep cell text on one line; show vertical lines
│  ├─ [0.1.7] With Gallery: Table, Gallery or Auto (default)
│  └─ [0.1.6] Controlled overrides; [App] persistence per account and table
├─ 07 Pagination and results summary
│  ├─ Optional client paging over the complete dataset
│  ├─ [App] Server snapshot with known total and actual page/size
│  └─ [Styled] Displayed range, count, numbered pages, Previous and Next
├─ 08 Selection and application actions
│  ├─ Opt-in multi-row selection; all rows eligible or an eligibility rule
│  ├─ [Styled] Eligible-page select-all and mixed state; off-page IDs survive paging
│  ├─ [Styled] Floating count and clear control; Actions sheet where supported
│  └─ [App] Toolbar, row, and bulk actions; bulk gets IDs plus loaded rows only
├─ 09 Record views [App]
│  ├─ [Styled] rowActions supplies id, row and busy
│  ├─ App-owned trigger, drawer, dialog or existing route
│  └─ Follow latest loaded row by ID; close when absent or obsolete; restore focus
├─ 10 Data states, freshness, and recovery
│  ├─ [Styled] Loading, blocking error, empty dataset, and no matches
│  ├─ [Styled] Retained refresh and refresh error; obsolete results are read-only
│  └─ [App] Retry, page correction, late responses, retention policy, scope-loss cleanup
├─ 11 State ownership and app integration
│  ├─ Local client intent or app-controlled acceptance; controlled in server mode
│  ├─ Accepted query vs. editor drafts vs. displayed snapshot
│  ├─ Filter/sort/page transitions; selection and presentation aren't query fields
│  └─ [App] Routes, URL/storage if needed, requests/cache, validation, auth, mutations
└─ 12 Extensibility, accessibility, and localization
   ├─ Public model/page/builder helpers; [App] own rendering in headless mode
   ├─ [Styled] Keyboard/focus behavior and accessible table/row names
   ├─ [Styled] Inherited theme and direction; English/Arabic, English fallback
   └─ [App] Labels and formatting; verify the real locale, focus, and narrow-layout journey
```

For exact constraints, see [version differences](#version-specific-capabilities), [model and renderer setup](#model-and-styled-renderer), [filter operators and editors](#filters-and-presets), and [actions, recovery, and language](#actions-recovery-and-language). Cross-check candidate features against the installed package and the app before using the [interview picker](interview.md#make-optional-features-visible).

## Version-specific capabilities

Check the entry the consuming package resolves, including workspace links and overrides. Use its public declarations for props and exports. For interactions without a prop, check matching renderer docs or the installed UI and stylesheet. If unverified, say so. **Settings → Layout** alone does not establish card support.

| Capability | What to check | npm `0.1.2` | npm `0.1.4` | npm `0.1.5` |
| --- | --- | --- | --- | --- |
| Initially hidden columns | `useTableweave` options accept `initialColumnVisibility` | No | Yes | Yes |
| URL builder helpers | Root exports `serializeBuilder` and `deserializeBuilder` | No | Yes | Yes |
| Single-select reset and default | `select` accepts a null choice ID and `defaultValue` | No | Yes | Yes |
| Retained progress | `TableRecovery` → `refreshing.pending` accepts `"query"` or `{ presetId }` | Yes | Yes | Yes |
| More pending targets and row effects | Inspect `pending` for `"filter"`, `"sort"`, `"page"`, `"page-size"` and `DataTableProps` for `refreshEffect` independently | No | No | Yes |
| Gallery | Styled `DataTableProps<T>.gallery` accepts `renderCard` | No | No | Yes |
| Compact toolbar, phone editor sheets, bulk Actions sheet | Check each renderer behavior separately | No | No | Yes |

The table above describes the named npm tarballs. For `0.1.7` check [Gallery on first paint](integration.md#settings-and-preferences) as well as the following `0.1.6` additions against the installed build:

| Addition over `0.1.5` | What to check |
| --- | --- |
| [Controlled Settings](integration.md#settings-and-preferences) | Root exports `TableweavePreferences`; `useTableweave` accepts `preferences`, `onPreferencesChange` and `defaultPageSize`. |
| Layout (0.1.7) | Settings ends with Layout. With `gallery`, show Table, Gallery and **Auto** (default). Controlled desktop and mobile overrides are independent. |
| Bounded cards | `DataTable` accepts optional `gallery.maxCardWidth` (default 420 CSS px) alongside `minCardWidth` (preferred minimum 280 CSS px). |

Local and registry builds can differ even at the same version. An unavailable optional feature can be omitted with agreement. If required, pause for a decision before planning implementation.

- **Intermediate release:** npm `0.1.3` includes `initialColumnVisibility` and single-select reset/default support. The builder serialization helpers arrive in `0.1.4`.
- **Controlled search:** In npm `0.1.4`, accepting the last submitted search preserves a newer draft and its debounce. A different external term resets the draft. Keep acceptance separate from row arrival.
- **Date cell formatters:** `formatDate`, `formatDateRange`, and `formatTimestamp` are root exports in npm `0.1.1`, not in npm `0.1.0`. Use them only when the installed root entry exports them. Otherwise reuse the app's formatters. Keep date-only values distinct from timestamps and preserve the raw accessor for sorting and filtering.
- **Settings → Layout:** npm `0.1.1` adds **Keep cell text on one line** and **Show vertical lines**. In `0.1.6`, control them through `preferences.singleLineCells` and `preferences.verticalLines`. Keep both out of the query.

## Model and styled renderer

- `tableweave` exports `useTableweave`, `getTableweavePage`, `getTableweaveBuilder` and types including `TableweaveColumn<T>`, `TableweaveQuery`, `TableweavePage<T>`, `FilterDefinition` and `TableweavePreset<T>`. React and React DOM 19 are peers; this entry is CSS-free. The styled entry `tableweave/heroui` exports `DataTable`, `DataTableProps<T>`, `TableRecovery`, `BulkSelection<T>`, and row/details context types. Check the installed manifest for styled peers. Local builds with the bottom-sheet keyboard fix require `@heroui/react` and `@heroui/styles` `^3.2.9`, Tailwind `^4`. Import `tableweave/heroui.css` after the app's Tailwind and HeroUI styles. Use headless only when the app intends to render and implement its own interaction UI.
- A column has `id`, string `header`, `accessor(row)` and optional `cell(row)`, `sortable`, `filter`. Keep a raw semantic accessor separate from formatted cells. Use stable unique nonblank string `row.id` or explicit `getRowId`; never use indexes. First data column is the row header and is locked in Settings. Flat columns only; there is no reorder, grouped headers or arbitrary locking.
- Where supported, `initialColumnVisibility: { updated: false }` sets a baseline for optional columns. Supply matching defaults and overrides for SSR and hydration. Users can reveal columns in Settings; don't reapply defaults in an effect or use visibility to hide data the user must not receive.
- In `0.1.6`, a paginated client with uncontrolled query can start at a valid `preferences.pageSize`. `initialPageSize` still enables client paging. `defaultPageSize` defaults to `initialPageSize` or 10. For a controlled query, [resolve the size in the app](integration.md#settings-and-preferences).
- Client mode takes the complete `rows` and `columns`. Set `initialPageSize` to enable client paging, even with controlled intent; omit it for no client pager. `initialBuilder` is optional. `TableweaveQuery` contains `builder`, `presets`, `sorting` and zero-based `pagination`. When controlling it, supply `query` and `onQueryChange` together. Only the query supplied back is accepted. Effective filters reset page and clear selection; sort/size reset page and retain selection; paging and visibility retain selection. URL changes initiated by the app must express the intended page explicitly.
- Server mode takes `columns`, top-level `query` / `onQueryChange`, and `server: { page }`, not `rows` or client initial options. A `TableweavePage<T>` has `rows`, `rowCount`, and actual `pagination: { pageIndex, pageSize }`. `undefined` means no snapshot, not an empty result. Query is requested intent; `getTableweavePage(table)` reads displayed facts. No automatic fetch or local reprocessing of server pages. Requires a known total and page index; no cursor-only table mode.
- Sort is opt-in per field (`sortable: true`), via the toolbar, not a header click. Single by default, ordered multi-sort with `multiSort: true`. `showSettings` enables the combined visibility/load-limit UI, with stock choices 10/25/50/100; no styled visibility-only switch. Omit it for fixed-size server paging (such as 20). Do not mount another pager on the same flow.

## Filters and presets

The six preset kinds are `search` (multiple `fields`, optional `debounce` and `matches`), `tabs` (one `field`, `options`, optional `defaultValue`), `select`, `multi-select` (one `field` and `choices`), `date` and `date-range` (one `field`, optional bounds/shortcuts). Presets combine with AND. Every declared target is reserved even when the preset is inactive; don't overlap targets or put them in the builder. Search matches across its declared fields, not the picker's option search.

Use stable string choice IDs and localized labels. Where supported, a single-select can include `{ id: null, label: "All statuses" }` to remove that preset. `"all"` is a real filter value. `defaultValue` seeds an uncontrolled select once; controlled tables set the initial ID in `query.presets`. Multi-select and builder choices require string IDs.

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

- `ChoiceSource` supports `items` and/or `load({ search, cursor?, signal }) → Promise<{ items, nextCursor? }>`. With both supplied, `items` provides [applied labels](integration.md#applied-choice-labels) and the [stable loader](integration.md#stable-choice-loaders) supplies picker results. Choice search, paging and retry are independent of record requests. In server mode each filter needs equivalent service semantics and validation.
- A `CustomOperator` requires `id`, `label`, `test`; may have `inverse`. Use `editor: "none"` or `editor: "custom"` with `normalize` and `render({ value, onChange })`. Keep the predicate and idempotent normalization pure and all operands serializable. Negation uses a configured inverse, not generic NOT. Missing values generally fail ordinary positive and negative comparisons; `0` and `false` are present. Use explicit empty operators and verify malformed values rather than assuming all invalid values count as empty.
- Date-only accessors use `YYYY-MM-DD`; date-time accepts a `Date` or an ISO instant with offset. Date operands are calendar days or an ordered pair of days. Instant day windows use half-open bounds across DST in the business zone. `dates` accepts `timeZone`, `now` and `relative`; set them deliberately when they affect semantics. No midnight refresh is scheduled. App/server and display locale are separate from business timezone.

## Actions, recovery, and language

- `selectable: true` or an eligibility predicate opts in. Header select-all touches only eligible displayed rows; off-page IDs remain. `bulkActions({ ids, rows, busy, clear })` supplies IDs plus only loaded selected objects. `rowActions({ id, row, busy })` and `toolbarActions` are app slots, not permissions. Prefer `rowActions` for record views; the built-in `details` drawer is deprecated. Use `label` and, where helpful, `getRowLabel` for meaningful names.
- `recovery` supports `loading`, `error`, `empty`, `no-results`, `refreshing`, and `refresh-error`; errors/empty variants can have an app callback where its type permits. Blocking recovery hides stale rows and totals. Retained obsolete pages keep their range but block paging and record actions and don't allow changing row selection; explicit Clear selection can remain. The app must withhold private data and discard scoped UI on access loss, not merely disable controls.
- Styled controls inherit app theme/font and HeroUI/React Aria `I18nProvider`; layout follows document `dir`. Arabic tags use Arabic; all other tags use English. Built-in digits are `0–9`, including dates. App owns labels, cells, choice names and custom messages/formatting. Locale changes alone should not alter request identity or reset query or selection. No custom catalog or per-table locale prop.

## Not built in

- Do not promise grouped headers or reordering, nested filters, cursor-only or unknown-total table paging, virtualization, built-in export, dataset-wide select-all, styled single-selection mode, auto-persisted URL/storage, bespoke renderer hooks, or broad SSR/browser support. A choice picker's optional cursor is not a table-paging API.
- Reuse a suitable app extension point, scope a separate supported alternative, or defer. Don't patch vendor components or present demo actions as built-in operations.
