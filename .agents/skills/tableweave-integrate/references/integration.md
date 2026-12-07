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

## Choose focused evidence

Use local/dev data only. Reuse the app's check commands. For client filters/selection, try an ineligible row and page changes, then an effective filter to verify selection reset. For fixed server paging, try status reset, Back/Forward, clamping without a second request, and retry or access loss as agreed. Where locale or responsive layout is required, check actual keyboard/focus and light/dark narrow behavior instead of relying on source review. Report scope honestly; a fixture is not evidence for production auth, SSR or other app routes.
