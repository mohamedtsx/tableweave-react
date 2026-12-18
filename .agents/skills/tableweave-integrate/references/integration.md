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

## Custom cells and record sheets

- For a compound identity cell, combine authorized fields through `cell(row)` and reuse the app's avatar, text, and formatting primitives. Keep the column accessor semantic and configure search or sort only for supported raw fields. Avoid repeating the name through a decorative avatar. Use the agreed fallbacks and isolate phone text left-to-right in an RTL cell (for example, `<bdi dir="ltr">`).
- Use `rowActions` to open the app's drawer, dialog or page by stable record ID. Keep the record ID and view/edit mode separate from the table query. The app owns loading and dismissal. Restore focus to the opener or a stable table region when the opener disappears. Preserve paging, filters and sorting unless a different transition was agreed. Keep existing `details` integrations working unless migration is in scope.
- Reuse the app's authorized detail loader, validation, mutation, and refresh policy if the sheet needs them. A deep link is not permission to view or edit a record. Agree on handling missing or denied records, unsaved edits, and save success/failure before wiring an edit flow. Don't offer a save button without a real, approved operation.

## Choose focused evidence

Follow the app's verification requirements. Don't add or run tests by default. If there is meaningful regression risk, propose the smallest local check that covers it: for example, the affected package's typecheck or build for wiring, or a manual journey with one important edge case for behavior. Use both types of checks only when they cover distinct risks. Low-risk changes may need none. Reuse an existing targeted test if it covers the risk; don't run the full suite unless required or justified by a specific broader risk.

Add a permanent test only if the app requires it or the developer approves guarding an important regression that existing coverage misses. Explain that gap and follow the nearest test convention (colocated or in an existing test folder). Don't introduce a runner, move tests, or add a test folder just to organize the tree. Inspect check scripts for route generation or other writes; include any changed paths and side effects in the approval plan, or choose a non-writing alternative. If a needed check can't run, report the gap rather than substituting a bigger suite or claiming the behavior passed.

Choose scenarios that match the approved risk, not a checklist to run in full. For client selection, check an ineligible row or selection reset after filtering. For a server table, check an applicable edge such as out-of-range paging or access loss (no stale rows, totals, or actions). For a route-owned sheet, a focused journey could open a deep link, enter edit mode, cancel, and close without losing the table query. For a compound cell, check a missing value or mixed-direction text if relevant. If keyboard/focus or RTL is an acceptance condition, check it in the app rather than relying on source review. Use local/dev data only; a fixture is not evidence for production auth, SSR or other routes.
