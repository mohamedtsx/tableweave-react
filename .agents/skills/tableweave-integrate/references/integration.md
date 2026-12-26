# Feature-local integration

These are shapes to adapt, not generators or required filenames. Follow the closest app precedent; keep its boundaries and existing primitives.

## Complete client dataset

```text
features/inventory/
├── page.tsx       [modify] pass the feature's loaded rows and recovery; mount table
├── queries.ts     [keep]   owned loading/retry and access policy, if present
├── columns.tsx    [create] typed columns and app cell formatters
└── table.tsx      [create] hook, styled renderer, approved controls and actions
```

Use `TableweaveColumn<InventoryRow>[]` or `satisfies readonly TableweaveColumn<InventoryRow>[]`. Sort/filter the raw fields, not the money/date/status labels. An illustrative composition with a unique SKU and optional paging:

```tsx
const table = useTableweave({ rows, columns, getRowId: (row) => row.sku, initialPageSize: 10 });
return <DataTable table={table} label={label} recovery={recovery} />;
```

Don't add an accepted-query store unless needed; the hook can own client intent. Put flags on columns, and add `features.ts` only when presets or other feature-wide configuration merits it. Keep action state and approved side effects with their app owners. For headless, render from the returned TanStack model and public builder/page helpers; don't import styled components or CSS into a headless-only app.

## Known-total server page

Trace a proposal through validation, acceptance, request and display. When the app accepts a change, give the mounted table the validated query promptly, even if the next page is slow. Use the existing router's pending intent if it owns that state. Keep the previous authorized snapshot together until replacement. A rejected navigation must leave the applied controls and page unchanged.

For controlled builders, round-trip `next.builder.rules` with each proposed `id` through URL validation, direct links and Back/Forward. Never regenerate IDs by index or match by criteria. Keep duplicate rules independently editable in the UI; strip IDs and collapse equivalent clauses only in the API payload and cache key. Check first-rule focus on acceptance, cancellation and rejection.

When the installed root exports `serializeBuilder` and `deserializeBuilder`, use them for a `{ join, ids, rules }` URL format. Validate the ID-free criteria against the app schema and handle `undefined` on restoration. Keep migration of older URLs in the app.

```text
features/bookings/
├── page.tsx            [modify] keep links, auth and recovery; hand off intent and snapshot
├── queries.ts          [keep]   app request, validation, cache and scope policy
└── table/
    ├── columns.tsx     [create] columns and localized cells
    ├── query.ts        [create] map URL intent and validated page; omit if no adapter needed
    └── table.tsx       [create] controlled hook, styled table, existing row links
```

Keep the existing route, URL validation, scope and loaders. For a fixed-size endpoint accepting `status` and one-based `page`, use the URL as accepted intent and keep status links outside the table. Those links reset page to one. Map the URL `page` to `query.pagination.pageIndex = page - 1` with fixed `pageSize`, an empty builder (`{ join: "all", rules: [] }`), `presets: {}` and `sorting: []`. Map `onQueryChange` to the accepted URL transition only for a permitted page proposal. Do not mirror an independent query in component state. Omit Sort, filters, selection, or Settings unless they are required and supported by the app and service.

```tsx
const table = useTableweave({ columns, query, onQueryChange, server: { page: snapshot } });
return <DataTable table={table} label={label} recovery={recovery} rowActions={rowActions} />;
```

- Build `snapshot` only from validated `{ rows, total, actualPage, pageSize }` (use the app's actual names). Map to `{ rows, rowCount: total, pagination: { pageIndex: actualPage - 1, pageSize } }`. `undefined` is useful during initial load/blocking error, not a substitute for fresh empty. If page 9 returned actual page 2, display page 2. If the route corrects the URL, replace rather than push and reuse the validated response when safe for the same authorized scope and criteria. Don't refetch just to echo a clamp; if there is no usable page, use the app's bounded correction policy.
- Keep requests and authorized choice loaders app-owned. Validate response row IDs/types, count and actual page facts before caching, using existing schemas. For richer endpoints, allowlist fields/operations and serialize normalized effective filters, ordered sorts with a deterministic tie-breaker, and pagination in the scope-aware request key. Ignore drafts, presentation state and obsolete responses. Use cancellation/late-response protection. Apply criteria to all eligible records before paging, never to the returned slice.
- Retain a snapshot only within app policy and scope. Mark older-criteria results obsolete while loading or on refresh failure. On access loss hide rows/totals/actions immediately and clear scope-bound cache/UI as appropriate; a keyed scoped remount may help with table-local selection/details. Preserve existing offline/fallback paths and never replace the app's authorization or mutation logic.

## Settings and preferences

For SSR (0.1.7+), supply identical preferences on the server and first client render. Saved desktop Gallery can render cards on the server. Keep card renderers SSR-safe and load `tableweave/heroui.css` before first paint. Verify reload with client scripts delayed, including narrow Auto inside a wide viewport.

Check the [0.1.6 capabilities](features.md#version-specific-capabilities) first. Omit `preferences` for per-mount Settings. To control Settings, pass the app's current overrides (including `{}` for defaults) and accept changes promptly. Query control is independent. For example, with an app-owned server page:

```tsx
import type { TableweavePreferences } from "tableweave";

// Inside the table component, using the app's validated settings and handler:
const preferences: TableweavePreferences = savedOverrides ?? {};
const table = useTableweave({
  columns, query, onQueryChange, server: { page: snapshot },
  preferences, onPreferencesChange, defaultPageSize: 25,
});
return <DataTable table={table} label={label} recovery={recovery} showSettings />;
```

- **Store overrides only.** All fields are optional: `layout?: { desktop?: "table" | "gallery"; mobile?: "table" | "gallery" }`, `pageSize?: number`, `columnVisibility?: Record<string, boolean>`, `singleLineCells?: boolean`, `verticalLines?: boolean`. Replace this table's overrides with the callback's complete next value. Merging into the old object can resurrect cleared settings. Omitted values inherit current defaults, including `initialColumnVisibility`. Ignore invalid values and unknown or required column IDs.
- **Resolve paging once.** Build the accepted query using a valid explicit URL size first, then a supported saved size, then the configured default (25 in the example). Preserve the distinction between absent and explicit sizes through URL validation. Use that same query for the first request, cache key and controls. `defaultPageSize` sets the Reset target; it doesn't override accepted pagination. A different Load limit proposes page one through `onQueryChange`. Never issue a second record read from the preference callback.
- **Reset to defaults** clears all overrides for this table, including both layout widths, visibility, both switches and remembered size. If the current load limit differs from `defaultPageSize`, Reset proposes the default size on page one. Otherwise keep the page. Preserve filters, sorting, selection and other tables.
- **Persist safely.** Only explicit Settings edits trigger saves. Update controlled state immediately; debounce storage writes per account and stable table key. Authorize and validate server reads and writes. Keep the latest edit through slow responses or save failures and use the app's recovery policy. On logout, account change or access loss, cancel pending saves, discard scoped state and ignore late responses. Never save on resize, hydration or incoming query/history changes. Display-only edits must not navigate, invalidate lists or fetch records.

## Applied choice labels

Consider a bookmark with two filters: **Assignee is Nadia** and **Status is Closed**. Even if Nadia has no closed records, the user needs her name to understand and remove the filter.

1. Read selected IDs from the accepted preset values or `rules[].value`, including arrays. `rules[].id` identifies an editable rule. Preserve those rule IDs through history. Keep translated labels out of filter criteria, URLs and record request keys.
2. For fixed options, reuse the localized choice list. For remote options, resolve the exact selected IDs within the current user's authorized choice scope, independent of matching rows and option pages. Prefer labels in the existing list response or an authorized batch lookup. Deduplicate per source and skip empty lookups. Never depend on a prior visit, the first picker page or one request per ID.
3. Supply `{ id, label }` for each selected value through `ChoiceSource.items` alongside `load`. Use localized pending and unavailable labels when necessary. Preserve the ability to clear a missing value. Avoid displaying opaque IDs or revealing whether an inaccessible record exists. Discard labels and picker state on access loss and ignore late responses from the old scope.

Verify a fresh direct link with no matches, then Back/Forward and removal of an unavailable choice when relevant. Also select a name in the picker and replace it with an updated or unavailable label. Check the summary and the reopened picker: some builds prefer a previously selected name over the app's replacement. Remount the scoped table on access changes to discard private state. If the app cannot resolve labels, record the missing capability before approval.

## Stable choice loaders

The styled picker uses `ChoiceSource.load` identity. Recreating the function can replace a visible list with **Loading options…** even on a cache hit. Pass updated labels through `items` and keep the loader stable while the authorized option source stays the same.

For example, in a component with a stable authorized client, use React's `useCallback` and the `ChoiceSource` type from `tableweave`. Adapt `client.assignees` to the app's existing reader. Here `scopeId` identifies the current access scope and `teamId` restricts the available people:

```tsx
const loadAssignees = useCallback<NonNullable<ChoiceSource["load"]>>(
  ({ search, cursor, signal }) =>
    client.assignees({ scopeId, teamId, search, cursor, signal }),
  [client, scopeId, teamId],
);
const choices: ChoiceSource = { items: appliedAssignees, load: loadAssignees };
```

Pass the callback directly. An inline wrapper or a reader recreated on every render defeats memoization. Give each field its own loader; share stable definitions, never account-specific results. Include all dependencies that change the authorized source, such as tenant, role, parent field or localized option source. Keep row results, pending flags and label fallbacks outside it. Preserve cursor handling, cancellation and the app's cache boundaries.

For a multi-select, reopen an applied value, type a search and select another option. Hold the row response, release it, then undo against a fresh cache entry. Check that options, search text and focus persist while checkmarks update. Watch for brief empty or loading states throughout; count choice calls separately from row requests. A network log alone misses cached resets. A changed search or **Load more** should still read the right options.

## Responsive presentation

Check [installed capabilities](features.md#version-specific-capabilities) independently. Use one `useTableweave` instance and one styled `DataTable`. Keep layout out of the accepted query, request key and React remount key. Reuse the app's responsive parent and let the table shrink inside it. Avoid a second mobile query, pager, toolbar or hidden copy of the results.

- **Table at all widths:** Omit `gallery`. Put the agreed identity first, keep essential values readable, and let wide rows scroll inside the table. Use approved initial visibility only when supported.
- **Gallery:** Add `gallery` to the existing `DataTable` only when approved. The app chooses content and styling. Tableweave supplies the named list, item identity and controls. Keep the card in the feature; extract a component only if warranted. For example, given authorized rows with a name and status label, the renderer can be as small as:

```tsx
<DataTable
  table={table} label={label} recovery={recovery}
  getRowLabel={(row) => row.name}
  rowActions={rowActions}
  gallery={{
    renderCard: ({ row, selection, actions }) => (
      <article>
        {selection}
        <h3>{row.name}</h3>
        <p>{row.statusLabel}</p>
        {actions}
      </article>
    ),
  }}
/>
```

Place `selection` and `actions` once each, outside other interactive elements. Use the same authorized `rowActions` as Table. Avoid a clickable card around buttons. With obsolete results, Tableweave withholds `actions` and disables selection; disable any additional interactions using `obsolete`. Column visibility does not restrict the card's row data. Use `busy` for card refresh styling if needed; `refreshEffect` applies to table data cells.

Keep these behaviors distinct when supported:

| What adapts | What drives it |
| --- | --- |
| Table or Gallery | With `gallery`, automatic switching uses table frame width, even without Settings. Below `gallery.breakpoint` (default 640 CSS px) is mobile/Gallery; at or above it is desktop/Table. |
| Layout choice (0.1.6) | With Gallery and Settings enabled, **Auto** is selected by default. With controlled preferences, Table or Gallery overrides only the current frame category; Auto removes only that override. With uncontrolled preferences, a manual choice follows resizing across both categories until Auto, Reset or remount. |
| Card width (0.1.6) | `gallery.minCardWidth` defaults to 280 CSS px; optional `gallery.maxCardWidth` defaults to 420 CSS px. Cards shrink in narrower frames. A sparse last row stays aligned to the logical start. |
| Compact toolbar | Table container up to 40rem. Tabs fill a row. Search grows beside adjacent fields in preset order and wraps when needed. |
| Filters, Sort and Settings editors | Viewport up to 40rem opens bottom sheets. A narrow panel on a wide screen can have compact controls with desktop editors. |
| Bulk actions | The floating count and × use the existing selection. Supply approved controls via `bulkActions`; the renderer opens them in **Actions** on any screen size. Dismissing preserves selection; × on the bar clears it. Avoid a duplicate Clear button. |

## Retained request feedback

During an actual retained refresh, use the installed `TableRecovery` contract. Identify the initiating control from the accepted change: `pending: { presetId: "status" }` uses the configured preset ID, even if the field has another ID. A preset that resets the page to zero is still a preset change. Use `"filter"`, `"sort"`, `"page-size"` or `"page"` only when supported. Older builds may accept only `"query"` for shared query feedback. Omit `pending` for a background refresh. Avoid starting progress for drafts, rejections or immediate cache hits.

Let the renderer place progress. In builds with local indicators, search, choice and date spinners replace their icons. Tabs and covered fields use shared feedback. Don't add a second spinner or target internal selectors. When supported, `refreshEffect` controls retained data-cell emphasis (`"dim"`, `"pulse"` or `"none"`); it doesn't control request timing.

## Custom cells and record sheets

- For a compound identity cell, combine authorized fields through `cell(row)` and reuse the app's avatar, text, and formatting primitives. Keep the column accessor semantic and configure search or sort only for supported raw fields. Avoid repeating the name through a decorative avatar. Use the agreed fallbacks and isolate phone text left-to-right in an RTL cell (for example, `<bdi dir="ltr">`).
- Use `rowActions` to open the app's drawer, dialog or page by stable record ID. Keep the record ID and view/edit mode separate from the table query. The app owns loading and dismissal. Restore focus to the opener or a stable table region when the opener disappears. Preserve paging, filters and sorting unless a different transition was agreed. Keep existing `details` integrations working unless migration is in scope.
- Reuse the app's authorized detail loader, validation, mutation, and refresh policy if the sheet needs them. A deep link is not permission to view or edit a record. Agree on handling missing or denied records, unsaved edits, and save success/failure before wiring an edit flow. Don't offer a save button without a real, approved operation.

## Choose focused evidence

If a library defect is suspected, first separate the app's behavior from the renderer's. Trace when the parent accepts a term, which labels it supplies and whether the loader reference changes. If approved, reproduce with synthetic rows and a minimal controlled parent on the installed build. Report the version, sequence, expected behavior and observations to the developer. Obtain permission before filing an upstream issue or adding a workaround.

Follow the app's verification requirements. Don't add or run tests by default. If there is meaningful regression risk, propose the smallest local check that covers it: for example, the affected package's typecheck or build for wiring, or a manual journey with one important edge case for behavior. Use both types of checks only when they cover distinct risks. Low-risk changes may need none. Reuse an existing targeted test if it covers the risk; don't run the full suite unless required or justified by a specific broader risk.

Add a permanent test only if the app requires it or the developer approves guarding an important regression that existing coverage misses. Explain that gap and follow the nearest test convention (colocated or in an existing test folder). Don't introduce a runner, move tests, or add a test folder just to organize the tree. Inspect check scripts for route generation or other writes; include any changed paths and side effects in the approval plan, or choose a non-writing alternative. If a needed check can't run, report the gap rather than substituting a bigger suite or claiming the behavior passed.

Pick the journey that exposes the agreed risk. Use local/dev data only. Examples:

- **Responsive records:** At 320 and 390 CSS px, check a long name, status and independent selection/action controls by touch and keyboard. Resize the frame inside a wide window and inspect a sparse row in wide Gallery. Confirm only the active results are reachable, query/page/selection survive, and switching alone makes no record request.
- **Saved Settings:** Override both layouts and revisit. Auto should clear one side; a single Reset should clear both. Check an explicit URL size against a different saved size, Reset with and without a size change, and logout with a pending save. Count preference writes separately from record reads.
- **Compact controls:** With two applied rules, check the count, open and dismiss an unfinished edit, and verify focus returns with unchanged results. Check Sort and Settings if enabled. Include RTL when relevant.
- **Server data:** Check page correction, a delayed preset change with one progress indicator, or access loss with no stale rows, totals or actions.
- **App interactions:** Check an ineligible row, a missing value in a compound cell, or canceling an edit in a deep-linked sheet without losing the query.
