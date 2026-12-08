# Organize a Tableweave feature

Tableweave is for interactive data workflows in feature-based React apps. Gamila informs the styled layout: TypeScript, React 19, HeroUI v3 and Tailwind CSS v4, with its own router, query client and localization. Only the [documented peers](../README.md#quickstart) are package requirements. Keep the app's own routing, data client, validation, localization, and theme; do not rearrange the app to match these filenames.

Use an ordinary table or list for a small static display. Choose Tableweave when the workflow needs capabilities such as server paging, sorting, filters, selection, or record actions. There is no minimum row count: a server-paged history is still the same feature for a user with one record.

## Agent-assisted integration (internal preview)

Copy the entire [`tableweave-integrate`](../.agents/skills/tableweave-integrate/SKILL.md) folder into `.agents/skills/` in the consuming app, including `references/`. With the package already installed, open the app in OpenCode V2 and try `@tableweave-integrate Add a table to our inventory feature.` The skill is distributed separately from the package and needs no plugin or access to this repo or Notion after copying. It uses the host's Ask modal, or chat if the modal is unavailable.

The skill should inspect first, tailor its questions, and propose the exact file tree, behavior, and verification before asking for approval. No edits on dismissal, decline, or silence; material revisions need new approval. A missing/incompatible package or unsupported required feature should stop implementation until resolved, not trigger a silent install or approximation. Preview acceptance covers discovery from a separate consumer, a complete client inventory flow with eligible selection, and a bookings-shaped fixed-size server flow that respects URL intent, actual response pagination, and access boundaries. This preview does not authorize the real Gamila pilot or establish production support. See the [approved Notion plan](https://app.notion.com/p/42f61b5e626480859640e153901665d2).

## Start with the existing feature

For a client table over a complete dataset, start with two files beside the feature's existing page and data code:

```text
features/<feature>/
├── page.tsx          # Existing feature screen and data handoff
├── columns.tsx      # Typed columns, localized headings, and custom cells
└── table.tsx        # useTableweave({ rows, columns }) and styled DataTable
```

If the table grows, group its files in `table/` within the feature. Keep column-specific sort and filter declarations in `columns.tsx`. Put table-wide options in `table.tsx` until there is enough configuration to warrant `features.ts` (for example, presets and bulk-action policy). Keep domain components and queries with their existing owners. Do not start with a generic app-wide wrapper, a second query store, or an empty config file.

Tableweave displays `—` for [missing data cells](behavior.md#data-cell-display), so cell callbacks can return formatter results directly.

### Format date-only cells

Import `formatDate(value, locale)` or `formatDateRange(start, end, locale)` from `tableweave` to opt in to the compact format used by the date presets. Pass your app's locale and keep the original ISO value in the accessor for sorting and filtering.

```tsx
import { formatDate, formatDateRange } from "tableweave";

const dueColumn = {
  id: "due", header: "Due", accessor: (row: Work) => row.due,
  cell: (row: Work) => formatDate(row.due, locale),
};
const windowLabel = formatDateRange(row.start, row.end, locale);
```

The helpers accept `YYYY-MM-DD` dates and a locale tag such as `en-US`. They use the Gregorian calendar and never shift the day based on the system timezone. Missing or invalid dates and reversed ranges return `undefined`; a same-day range shows one date. Tableweave does not automatically format cells.

### Format timestamp cells

Use `formatTimestamp(value, { locale, timeZone })` for any column that shows an instant. Pass the app's display locale and timezone explicitly. The formatter shows both the date and time; for example, `2026-11-02T05:00:00Z` appears as **Nov 2, 2026, 12:00 AM** in `en-US` and `America/New_York`.

```tsx
import { formatTimestamp } from "tableweave";

const display = { locale: "en-US", timeZone: "America/New_York" };
const createdColumn = {
  id: "created", header: "Created", accessor: (row: Work) => row.createdAt,
  cell: (row: Work) => formatTimestamp(row.createdAt, display),
};
```

The input must be an ISO timestamp ending in `Z` or an explicit `±HH:MM` offset. Missing, invalid, and offset-free values return `undefined`. Keep the raw timestamp in the accessor: display formatting does not change sorting, filtering, or the filter timezone.

## Add an adapter for server paging

Add a feature-local `table/query.ts` when the app's URL/request shape differs from Tableweave's query and page types. Gamila's [My bookings example](https://app.notion.com/p/42f61b5e626480739243f2b93bb10e87) shows this split without moving the route or the rest of the booking feature:

```text
apps/web/src/
├── routes/_public.bookings.index.tsx   # Existing guard, URL validation, loader
└── features/bookings/
    ├── bookings-page.tsx              # Access, status links, page composition, recovery
    ├── queries.ts                    # Existing account-scoped query options
    ├── booking-facts.tsx              # Existing money, time, and status renderers
    └── table/
        ├── columns.tsx               # Booking columns and Lingui copy
        ├── query.ts                  # Pure URL ↔ intent and response → snapshot mappings
        └── table.tsx                 # Styled table composition and booking links
```

The page hands the table a displayed page, the current URL search, and a callback: `<BookingsTable page={data} search={search} onPageChange={goToPage} />`. There is one accepted query: the URL. The adapter maps its one-based page to Tableweave's zero-based request and maps the validated response's **actual page, rows, and total** into `TableweavePage`. For example, if page 9 is requested and the reader returns page 2, display page 2; do not request it again merely to echo the clamp. Gamila's status links remain outside the table and reset the URL to page 1.

Expose only operations the endpoint implements across the full dataset. The bookings reader accepts `status` and `page` and has a fixed page size of 20; don't add builder filters, sorting, Settings, or a second pager. Never locally filter, sort, or repaginate a server snapshot. The page and data layer own authorization, validation before caching, request identity, retry, and whether older results may be shown. Do not pass an old account's rows, totals, or actions after access loss. If retaining an older query's page, use the [obsolete recovery contract](behavior.md#recovery-and-server-boundary). See the [runnable server recipe](server-recipe.md) for the fuller integration.

## Pilot on a local app checkout

Use a pinned local tarball and a non-deployed checkout, with development data and accounts. Check the actual app's HeroUI peer versions before installing; import `tableweave/heroui.css` after its shared Tailwind/HeroUI styles. Reuse the app's theme, fonts, and locale provider rather than adding table-specific copies. Retain the current UI as a rollback path. Before proposing rollout, check paging and status changes, error/retry and access loss, then English and Arabic/RTL in both themes at desktop and narrow widths. This is a pilot checklist, not evidence that Gamila has been integrated or that publication is approved.
