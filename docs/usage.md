# Organize a Tableweave feature

Tableweave fits into an existing React feature. Keep the app's routes, data fetching and caching, validation, authorization, localization, and theme. Colocate column definitions, table composition, and any adapters with the feature. The file trees below are examples, not required layouts. See the [manual quickstart](quickstart.md) for the styled and headless setup requirements.

Use an ordinary table or list for a small static display. Choose Tableweave when the workflow needs capabilities such as server paging, sorting, filters, selection, or record actions. There is no minimum row count: a server-paged history is still the same feature for a user with one record.

## Agent-assisted integration (internal preview)

Copy the entire [`tableweave-integrate`](../.agents/skills/tableweave-integrate/SKILL.md) folder into `.agents/skills/` in the consuming app, including `references/`. With the package already installed, open the app in OpenCode V2 and try `@tableweave-integrate Add a table to our inventory feature.` The skill is distributed separately from the package and needs no plugin or access to this repo or Notion after copying. It uses the host's Ask modal, or chat if the modal is unavailable.

The skill checks the installed package and offers a shortlist of Playground features that fit the app. It separates ready choices, work that needs app or backend changes, and unavailable features. Select multiple columns or independent features together. For an existing table, describe what to change and what to preserve.

For example, try `@tableweave-integrate Keep our desktop directory. On phones, show name and status together and keep the existing Open action.` When the installed styled renderer supports [Gallery](#show-records-as-cards), the skill should offer cards or a table at all widths. The plan names the fields and actions on each card separately from desktop columns. If Gallery is unavailable, it should explain the gap and confirm an alternative or defer the request. A matching version string alone cannot establish support.

For a server-backed filter, try `@tableweave-integrate Add an assignee picker. Bookmarks should show names even with no matching rows, and choosing more people should keep the picker open.` The plan should identify how the app [resolves applied labels](../.agents/skills/tableweave-integrate/references/integration.md#applied-choice-labels) and [keeps the option loader stable](../.agents/skills/tableweave-integrate/references/integration.md#stable-choice-loaders). Changing the results page should leave the picker's search, options and focus intact while it stays open.

The [final plan template](../.agents/skills/tableweave-integrate/references/plan-template.md) records observable behavior, exclusions, the exact file tree, and focused local verification without new test files by default. Changes require explicit approval, including material revisions. A missing dependency or unresolved required feature blocks implementation. The [preview evidence](evidence/tableweave-integrate.md) covers isolated fixtures and static package checks; a real-app pilot remains open.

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

Import `formatDate(value, locale)` or `formatDateRange(start, end, locale)` from `tableweave` for compact date labels. The styled Arabic range preset uses month names to avoid repeating the month and year for each day. Pass your app's locale and keep the original ISO value in the accessor for sorting and filtering.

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

## Use your app button

Pass `components={{ Button: AppButton }}` to a styled `DataTable` to use your shared HeroUI button for its [built-in actions](behavior.md#built-in-buttons). This includes Filters, Sort, Settings, buttons inside popovers and sheets, and numbered pages. Previous and Next use `Pagination.Previous` and `Pagination.Next`. They keep their own implementation, as do `CloseButton` and controls inside other HeroUI components. Tableweave leaves `toolbarActions`, `rowActions` and `bulkActions` as supplied.

Define the component outside the table so rerenders preserve focus. In React 19, HeroUI's `ButtonProps` includes `ref`; spreading the remaining props forwards it along with `onPress`, accessible names and styles. This example uses the browser's Web Animations API. No ripple package or extra stylesheet is required.

```tsx
import { Button, type ButtonProps } from "@heroui/react";
import { useRef } from "react";
import { useTableweave, type TableweaveColumn } from "tableweave";
import { DataTable } from "tableweave/heroui";

export function AppButton({ children, onPressStart, ...props }: ButtonProps) {
  const ripple = useRef<HTMLSpanElement>(null);

  return (
    <Button {...props} onPressStart={(event) => {
      onPressStart?.(event);
      const layer = ripple.current;
      if (!layer || typeof children === "number" ||
          event.pointerType === "keyboard" || event.pointerType === "virtual" ||
          props.isDisabled || props.isPending || props["aria-disabled"] === true ||
          props["aria-disabled"] === "true") return;

      for (const animation of layer.getAnimations()) animation.cancel();
      const origin = `${event.x}px ${event.y}px`;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      layer.animate(reduced ? { opacity: [0.08, 0.08] } : {
        clipPath: [`circle(0% at ${origin})`, `circle(150% at ${origin})`],
        opacity: [0.14, 0],
      }, { duration: 140, easing: "ease-out" });
    }}>
      {(state) => <>
        {typeof children === "function" ? children(state) : children}
        <span ref={ripple} aria-hidden="true" style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          borderRadius: "inherit", background: "currentColor", opacity: 0,
        }} />
      </>}
    </Button>
  );
}

type Project = { id: string; name: string };
const columns: TableweaveColumn<Project>[] = [
  { id: "name", header: "Project", accessor: (row) => row.name, sortable: true, filter: "text" },
];

export function ProjectsTable({ rows }: { rows: Project[] }) {
  const table = useTableweave({ rows, columns, initialPageSize: 10 });
  return <DataTable table={table} label="Projects" showSettings components={{ Button: AppButton }} />;
}
```

The numeric-child check skips all number-only buttons, including every page number, so the whole pager feels the same. Adjust that policy in your app. Only the decorative layer animates. HeroUI keeps its press scale and handles activation once, including Enter and Space. Omit `components` to keep stock HeroUI buttons.

## Start with some columns hidden

Pass `initialColumnVisibility` to `useTableweave` with either client rows or a server page. Use column IDs as keys. Omitted columns start visible, and the first data column always starts visible.

```tsx
const table = useTableweave({
  rows, columns,
  initialColumnVisibility: { sourceLanguage: false, publishedLanguages: false },
});
return <DataTable table={table} label="Articles" showSettings />;
```

For SSR, supply the same initial values on the server and client. An effect runs too late to change the server HTML. Users can reveal columns in **Settings → Shown columns**. The hook reads the initial map once per mount. Hiding a column does not restrict access to the row data.

### Remember personal settings

For controlled settings, keep `TableweavePreferences` (from `tableweave`) in your application. Pass an empty object for a new user. For example, given client `rows` and `columns`:

```tsx
const [preferences, setPreferences] = useState<TableweavePreferences>(saved);
const table = useTableweave({
  rows, columns,
  initialColumnVisibility: { author: false },
  initialPageSize: saved.pageSize ?? 25,
  defaultPageSize: 25,
  preferences,
  onPreferencesChange(next) {
    setPreferences(next);
    scheduleSave(next);
  },
});
```

`scheduleSave` is app code. Debounce writes per account and table, authorize each write on the server and drop pending work on logout. Store only overrides. Optional fields are `columnVisibility`, `singleLineCells`, `verticalLines`, `pageSize` and `layout` (optional `desktop` and `mobile` choices of `"table"` or `"gallery"`). Auto is an absent choice. Returning a setting to its default removes that override. The required first column stays visible.

For [server paging](server-recipe.md), set the accepted query's page size before fetching: use a valid URL value, then the saved size, then the configured default. Omit `initialPageSize` in server mode. Use `onQueryChange` for page requests. Saving display preferences or resizing must not fetch rows.

## Show records as cards

Supply the same preferences and rows for SSR and hydration. Since 0.1.7, a
saved desktop Gallery renders cards on the server, so `renderCard` and its
actions must be safe to render there. Auto uses Table as the server fallback.
With scripting enabled, the shipped CSS guards width-dependent results on
narrow frames until measurement. Custom breakpoints defer width-dependent
results at all widths until measured. The toolbar remains available.

Supply `gallery.renderCard` on the styled `DataTable`. Your app chooses the card markup, fields and styles. Tableweave provides the list, responsive columns and controls. For example, with a table of projects:

```tsx
<DataTable
  table={table}
  label="Projects"
  showSettings
  getRowLabel={(row) => row.name}
  rowActions={({ id, busy }) => (
    <button disabled={busy} onClick={() => openProject(id)}>Open</button>
  )}
  gallery={{
    breakpoint: 640,
    minCardWidth: 280,
    renderCard: ({ row, selection, actions }) => (
      <article>
        {selection}
        <h3>{row.name}</h3>
        <p>{row.status}</p>
        {actions}
      </article>
    ),
  }}
/>
```

These optional sizes are in CSS pixels; the example shows the defaults. **Settings → Layout** offers Table, Gallery and Auto, in that order. Auto is selected by default and uses Gallery below `breakpoint`, including when Settings is hidden. With controlled preferences, a manual choice applies on the current side of the breakpoint. Without them, manual choices follow resizing until Auto or remount. Omit `gallery` for a table at all widths.

By default, cards fill the available width when only one column fits. When two or more columns fit, each card stays in its column and is capped at 420 px, even for a single result. Set `gallery.maxCardWidth` to `420` to keep the previous cap at every width. Your app controls title wrapping and card density.

Place `selection` and `actions` once each outside other clickable elements. Use `rowActions` for interactive tools so Tableweave can withhold them on obsolete results. The `CardContext<T>` type from `tableweave/heroui` also provides `id`, `selected`, `busy` and `obsolete`. Disable any extra interactions on obsolete cards. Hidden columns do not restrict the fields passed to a card. See the [Playground card](../stories/playground/data.tsx) for an example with status and localized dates.

### Animate card arrivals

Keep optional entrance effects in the card returned by `gallery.renderCard`. Tableweave handles the [Gallery layout, focus and paging](behavior.md#gallery). Your app decides when to animate. `refreshEffect` applies only to table data cells.

Trigger the effect from an event your app knows about. A card can mount again when someone changes pages, clears a filter or switches layouts.

- **First results:** If your app uses an entrance animation, apply a subtle fade once when the first results appear. Track that first display in the parent so remounting a card cannot replay it.
- **New record:** After a successful create, match the new record’s ID against `renderCard`’s `id`. Highlight only that card and clear the marker after it appears or the user changes views.
- **Routine updates:** Show results immediately on pagination, search, filtering, sorting, refresh, selection and layout changes. Skip entrance effects for keyboard navigation and users who prefer reduced motion.

## Configure a single-select preset

Single-select presets show only the choices you supply. To let users reset the filter from the menu, include one option with `id: null` anywhere in the list. You choose and translate its label. Set `defaultValue` to a choice ID to start an uncontrolled table filtered, or omit it to start unfiltered.

```tsx
const status = {
  id: "status", kind: "select", field: "status", label: "Status",
  defaultValue: "active",
  choices: { items: [
    { id: null, label: "All statuses" },
    { id: "active", label: "Active" },
    { id: "inactive", label: "Inactive" },
  ] },
} as const;
```

Choosing **All statuses** removes `status` from `query.presets` while keeping search and other filters. It does not reapply the default. In controlled or server mode, set the initial ID in `query.presets` yourself. Omit the ID for unfiltered results.

Use `null` for a reset even if the label is “None”. A string ID such as `"none"` filters for that actual value. A loader can return the same `null` choice in its results. Without it, the menu offers no reset action. Multi-select presets and builder choices require string IDs.

## Migrate from details to rowActions

`DataTable`’s `details` prop and the `RecordDetails<T>` and `DetailsContext<T>` types are deprecated. Existing integrations still work. The built-in drawer and its dedicated API will be removed in a future breaking release. `RowContext<T>` remains supported.

Replace `details` with a button in `rowActions`. If you already render other actions, return them alongside the button. Pass the stable ID to your app’s drawer, dialog or route:

```tsx
<DataTable
  table={table}
  label="Projects"
  rowActions={({ id, row, busy }) => (
    <Button aria-label={`Open ${row.name}`} isDisabled={busy} onPress={() => openProject(id)}>
      Open
    </Button>
  )}
/>
```

Move `title`, `render` and `actions` into the app’s view. Your app now loads the record and handles errors and dismissal, including the old `close()` callback’s job. Keep the open ID separate from the table query. For a view based on displayed rows, resolve the ID against fresh data and dismiss if the record disappears or results become obsolete.

The [Playground source](../stories/playground/table.tsx) shows a read-only HeroUI drawer. After Escape or Close, it focuses the original button if available, otherwise the **Live table** region.

## Add an adapter for server paging

For a URL-backed builder, [preserve the generated rule IDs](url-filters.md) when accepting proposals and restoring history. The example separates route state from the page request.

Add a feature-local `table/query.ts` when you need to translate between the app's URL or API and Tableweave's query and page types. For example, an orders feature can add a table without moving its route, data code, or domain components:

```text
features/orders/
├── page.tsx          # Existing page composition, status controls, and recovery
├── queries.ts        # Existing app-owned requests, validation, and caching
└── table/
    ├── columns.tsx   # Typed columns, localized headings, and domain cells
    ├── query.ts      # Map app query intent and validated server responses
    └── table.tsx     # Controlled table composition and existing row actions
```

Pass accepted intent as `query`, handle proposals in `onQueryChange`, and pass the displayed snapshot separately as `server: { page }`. If the app already stores paging in the URL, keep it as the single source of accepted intent rather than mirroring it in table state. For a one-based API, map page 1 to `pageIndex: 0`. Map the validated response's **actual page, rows, and total** into `TableweavePage`: if page 9 is requested and the API returns page 2, display page 2 without refetching just to echo the clamp. Existing status controls can stay outside the table and reset to the first page when the status changes.

Expose only operations the endpoint implements across the full dataset. For example, if it accepts only `status` and `page` with a fixed page size, omit builder filters, sorting, and page-size changes. Use one pager. Never locally filter, sort, or repaginate a server snapshot. The app owns authorization, validation before caching, request identity, retry, and whether older results may be shown. After access loss, do not show the previous scope's rows, totals, or actions. See the [recovery contract](behavior.md#recovery-and-server-boundary) and the [server paging contract](server-recipe.md).

### Show progress for retained server rows

Derive `recovery` from the app's current request and displayed snapshot. For example, after accepting a page change, keep the old snapshot in `server.page` and render:

```tsx
<DataTable label="Orders" table={table}
  recovery={{ kind: "refreshing", obsolete: true, pending: "page" }}
  refreshEffect="none" />
```

Set `obsolete` when the snapshot belongs to a different query. A background refresh of the displayed query can omit both `obsolete` and `pending`. For a query change, `pending` can point to `"filter"`, `"sort"`, `"page"`, `"page-size"`, or `{ presetId: "your-preset-id" }`; existing `"query"` callers keep the shared slot by Filters and Sort. Omit `recovery` when fresh data is ready, or supply `"empty"` or `"no-results"` if the app knows why a successful response has no rows. For a failed update, use `kind: "refresh-error"` with the same `obsolete` value and an optional `action: { label: "Retry", onPress: retry }`.

Omit `refreshEffect` for a steady reduction in data-cell content opacity, opt into `"pulse"` to fade the content out and back in, or use `"none"` as above to keep it at full opacity. Cell backgrounds, dividers, and selection and action columns stay unchanged. All three show the same progress and accessible status. Apps still own request timing, caching, retries and replacement of `server.page`.

## Pilot on a local app checkout

Use a pinned package version or local tarball in a non-deployed checkout with development data and accounts. For the styled entry, check the app's HeroUI peers and [stylesheet order](quickstart.md#styled-heroui-table). Reuse the app's theme, fonts, and locale provider. Retain the current UI as a rollback path. Before proposing rollout, verify paging, feature-specific controls, retry, and access loss. Check desktop and narrow layouts in the app's supported themes and locales, including RTL where applicable. This checklist does not establish production readiness or authorize rollout.
