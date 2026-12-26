# Architecture and setup

## Package and state boundaries

One React package, provisionally `tableweave`: root for a typed CSS-free headless controller, `tableweave/heroui` for the styled table, and `tableweave/heroui.css` for the opt-in stylesheet. Use explicit ESM exports and declarations; verify optional styled peers with packed consumers. Headless code does not import HeroUI, React Aria, CSS, Tailwind, a router, or a fetch/cache library. Styled code can import headless behavior. Do not promise public deep imports or unverified export names.

Keep behavior in a per-instance React controller with pure transitions. The accepted serializable query carries preset values, flat builder rules/join, an ordered list of sorts, and page index/size. Visibility, selection and details are presentation state; rule drafts, picker search and overlays are transient. Propose one complete controlled update, without optimistically mirroring rejected proposals. Typed field accessors feed semantic values; display cell formatting is separate. TanStack Table supplies local sorting, pagination and the row model; the library supplies one composite filter predicate. In manual mode the app supplies the page, metadata and status; Tableweave does not fetch or recompute the page.

The [consumer layout](usage.md) is separate from the library source layout below. Tableweave fits into an existing app feature without assuming a particular repository layout, router, fetch/cache library, or translation library. The app keeps its routes, validation, data layer, and domain UI. Compose at the feature boundary without adding a second source of accepted query state.

## Source layout

```text
src/
├── index.ts                          # Headless public entry
├── table/
│   ├── use-tableweave.ts              # Controller, types, TanStack adapter
│   ├── query.ts                      # Query validation and page transitions
│   └── filters/                     # Accepted rules and pure evaluation
└── heroui/
    ├── index.ts                      # Styled public entry
    ├── styles.css                    # Stylesheet entry
    ├── locales/                     # Internal en/ar catalogs, type contract, locale hook
    ├── table/
    │   ├── grid.tsx                  # Grid composition
    │   ├── toolbar.tsx               # A1–A4 composition and preset coverage
    │   └── grid.css
    ├── features/
    │   ├── settings/
    │   │   ├── settings.tsx          # Menu and drill-down focus
    │   │   ├── shown-columns.tsx
    │   │   ├── load-limit.tsx
    │   │   ├── layout.tsx            # Layout picker and table switches
    │   │   └── settings.css
    │   ├── gallery/                  # Container sizing, list and card controls
    │   ├── pagination/               # Pager and its styles
    │   ├── sorting/                  # Toolbar sort flow and its styles
    │   ├── recovery/                 # App-driven recovery states and styles
    │   ├── filters/                  # Builder, shared editors, and presets/ (one module per kind)
    │   ├── selection/                # Floating bulk actions
    │   └── details/                  # Deprecated built-in drawer
    └── ui/
        ├── editor-sheet/             # Mobile Filters, Sort and Settings panels, nested editors and footer action
        ├── rule.css                  # Shared filter and sort rule sizing and borders
        ├── searchable-picker/       # Inline HeroUI SearchField and ListBox
        ├── icons/                    # Typed Icon, SVG assets, styles, attribution
        └── value-editor-popover/     # Shared popover and its styles
```

- Use short, descriptive kebab-case filenames. Let the directory provide context: `settings.tsx`, not `table-settings.tsx`. Use direct internal imports; reserve entry barrels for public surfaces.
- Use `@/table` for the headless entry and `@/table/*`, `@/locales/*`, and `@/ui/*` for direct cross-directory imports into `src/table/`, `src/heroui/locales/`, and `src/heroui/ui/`, respectively. Keep the `.js` extension on direct module imports. TypeScript and Vite resolve these aliases in source, and the package build rewrites them to relative ESM specifiers in JavaScript and declarations. Published entry points stay unchanged.
- Keep headless policy and the TanStack adapter in `src/table/`. Add styled capabilities under `src/heroui/features/<feature>/`, with subfolders only when there is enough code to group. Keep shared UI in `src/heroui/ui/`; it must not import feature state. Grid composition lives in `src/heroui/table/`. Add folders only when a slice needs them.
- `DataTable` mounts one results layout at a time. Gallery uses the same TanStack page, selection, toolbar, recovery and pager as Table. Server HTML and initial hydration use the resolved desktop choice. CSS guards width-dependent results until client measurement; the frame observer owns subsequent changes. The app renders card content through the [styled entry](usage.md#show-records-as-cards).
- Colocate each stylesheet with its owner and import it once from `src/heroui/styles.css`. Consumers load Tailwind and HeroUI before `tableweave/heroui.css`; neither JavaScript entry imports CSS. Include all referenced CSS, assets, and attribution in the packed package, not the implementation TypeScript source.
- Keep localized phrases in typed `src/heroui/locales/{en,ar}.ts` catalogs and read the inherited React Aria locale. Resolve built-in operator and relative-date names by stable ID in the styled layer; keep custom labels, filter operands, and query semantics at their current owners. Do not add a translation-library dependency, public catalog API, or required provider.
- Use the internal typed `Icon` for Tableweave-owned glyphs. Keep built-in HeroUI icons where used, and keep accessible labels on the controls that own decorative icons. Preserve asset provenance and RTL behavior.
- Storybook replaces the standalone demo. `.storybook/` owns tool configuration; `stories/playground/` owns the single interactive workspace. It uses only public Tableweave entries. Keep Playwright journeys in `tests/`; the workspace stays out of the npm package.

### Storybook playground

- One canvas is the landing page. Storybook's native Controls are the only configuration surface: start with data and renderer, then table features, then query and recovery simulation. Start here links to reproducible starting configurations using Storybook args. Args describe configuration, not edits, accepted query, selection, or pending requests. The canvas leads with the live table, followed by a collapsed State inspector and a full workspace reset. Keep the actual table as the place to exercise editors, focus and overlays; the inspector can seed editor samples and shows accepted query, last proposal, and displayed rows/page, visibility and selection.
- The four numbered Controls headings use larger, high-contrast text in sentence case in the Storybook manager. Keep the native expand/collapse behavior and leave the canvas and ordinary control labels unchanged.
- Compatible changes (including renderer or language) preserve query and presentation state. Clearing scope or resetting the workspace clears presentation state explicitly. Reset restores default Storybook args and live state, even when args did not change. A standalone canvas still loads and can be used without the manager.
- **Work tags** and **Work window** are off on first load and after reset. Enable either under **Controls → Find and sort records → Quick filters**. The primary **Restore** toolbar action restores the sample records, not the Storybook configuration.
- **Record details** and **Replace** independently contribute buttons to `rowActions`. The Playground owns the [record drawer](behavior.md#record-details) and its open ID outside the table query.
- With Custom cells enabled, the playground uses the public date formatters for calendar days and for timestamps in the fixture's time zone. The raw date and timestamp values still drive filtering and sorting. Use Settings → Shown columns to reveal **Updated** and Settings → Layout to exercise the styled layout controls.
- Simulated server paging works the same in development and static builds. The fixture generates pages with the public client controller and feeds them to a separate manual controller. A held or failed request can keep its old rows and page facts; applying the latest result, clearing scope or replacing a row is observable. This is not network or production integration evidence and does not replace the [server recipe contract](server-recipe.md).
- In normal server simulation, the first request loads for five seconds without rows or a pager. Accepted page, page-size, preset, filter, and sort changes request a new page with the same delay and identify the initiating control through `TableRecovery.pending`. While waiting, keep the last response's rows and pager together and disable obsolete record controls and navigation. New requests cancel superseded ones; leaving server mode, revoking scope, or overriding recovery cancels the pending request. **Server responses** also offers fail-before-retry and immediate success. **Results state** still offers manual hold/error overrides, and **Retained row treatment** compares dim, pulse and none.
- The shared **Server paging** link starts with the full fixture and requests the unfiltered first page; changing **Data mode** in Controls preserves compatible settings and query intent. Empty dataset, no matches, a retained page, and a held tab refresh with pulsing rows also have shareable starting configurations. The pulse preview ends when an accepted query needs a new page or when the user chooses **Resume results**. Resume preserves the displayed page; a changed query follows the normal simulated request lifecycle.
- Verify that features combine without stale rules when a field changes ownership, a blocked proposal leaves the accepted page intact, a retained obsolete page disables record controls, reset restores defaults, and the table appears in the first mobile viewport. The Playground may use HeroUI's supported theme tokens as a consumer, but must not patch vendor selectors or change published styles. Smoke-test the built manager and canvas under a URL subpath before offering the artifact for publication.

## Filter evaluation decision

Slice 3 manages the complete query in `useTableweave`; it supplies sorting and pagination to TanStack and compiles builder rules and preset values into a single global-filter predicate. The styled layer owns only the band, unfinished edits, and option UI. `onQueryChange` reports normalized proposals; in controlled mode the app accepts by supplying the new `query`. Compare effective criteria independently from presentation identity: for example, duplicating a rule creates an editable ID without resetting the page or selection.

Use one small, table-driven evaluator and shared operator descriptors for operand validation, normalization, comparison, editor kind, and optional inverses. Compile accessors, values, and date bounds once per accepted query with explicit clock/timezone, not for each row. Combine preset and builder predicates once; do not add another evaluator or make the server recipe a runtime dependency.

Do not use qnot. A standalone Node check with published `@qnot/core` 0.1.0 found that it covers flat All/Any and basic comparisons, but its defaults differ for negative filters on empty row values, invalid numeric row values, and whole-calendar-day matching. DST interval mapping worked with custom bounds. Supporting the required behavior would still mean owning those rules plus translating to a vendor query model. This was a representative comparison, not a complete implementation or LOC benchmark. React Query Builder is out of v1; TanStack DB is only an optional app integration.

## Setup and renderer gate

Slice 1 bootstrapped React 19, strict TypeScript, TanStack Table v8, HeroUI v3/Tailwind v4, pnpm, Vite, Vitest, and Playwright. Use the checked-in manifest and frozen lockfile; check package-name rights separately before publishing. The additional dependencies are split by role:

```bash
# Library runtime
pnpm add use-debounce @internationalized/date

# Repository tooling; declare @playwright/test only once
pnpm add -D publint @axe-core/playwright @playwright/test
pnpm exec playwright install chromium
```

- `use-debounce`: record-search commits; cancel on clear, scope change and unmount. Do not debounce local picker searches unnecessarily.
- `@internationalized/date`: shared calendar arithmetic and timezone boundaries; use the next local day's start as the exclusive whole-day end.
- `@internationalized/number` and React Aria Components: styled-only imports use the same locale-aware number parser and locale context as HeroUI NumberField, so Apply and Enter can validate a typed draft before NumberField commits on blur. The root does not import either dependency.
- Fetching, response validation, cache, cancellation and authorization are app policies, not toolkit dependencies. The playground does not include a backend.
- `pnpm build` recreates the generated `dist/` directory so removed source files cannot linger in a tarball. `publint` runs after building. `@axe-core/playwright` uses one shared browser fixture and supplements explicit keyboard/focus checks. Keep the resolved lockfile and verify frozen installation.

**Slice 2 renderer decision:** Use the public HeroUI Table in the styled entry. HeroUI owns grid rendering and keyboard navigation; TanStack owns the displayed row model and selected IDs. Adapt selection changes for the displayed page only, so HeroUI's select-all and deselect-all cannot rewrite off-page selection. The CSS export is for surrounding layout, not HeroUI selector overrides. Prefer a supported variant or app-owned theme for contrast issues; document remaining findings rather than replacing the renderer. See the [Slice 1 comparison](evidence/slice-1.md) for the original results. Public prop syntax is still provisional; choose a server framework only for the server recipe slice.
