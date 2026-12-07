# Slice 3 — Presets and full filter builder

[Filter playground](../../playground/filters.tsx): run `pnpm dev`, then open `/filters.html`. The demo includes all six preset kinds, a controlled-query acceptance switch, and a simulated asynchronous Assignee directory with paging, stale responses and a recoverable failure (`retry`).

## Verified behavior

- Focused Chromium: **Filter by** opens with the SearchField focused and eligible fields visible below it; preset targets are absent, a non-matching term shows the inline empty state, and Escape clears then dismisses and returns focus. The scoped axe scan reported no violations. Rejected controlled proposals left the builder band and page unchanged.
- Focused Chromium: numeric zero via Enter, inclusive numeric range and disabled Apply on a partial draft, independent same-field duplicates, Negate and Match Any, static single/multiple choices and final-value removal, Boolean false, relative date, single-date and date-range calendars, custom typed value, no-input rule, asynchronous options, Retry and retained choice label. Tabs, debounced record search, select, multi-select, date and date-range presets composed independently. The [text-path evidence](slice-3-text-rule.md) covers cancellation, selection and hidden active rules.
- Focused evaluator checks: missing and invalid operands, false and zero, empty values, stable rule IDs, neutral/overlapping/unknown preset ownership, scalar and collection matching, search across multiple fields, and half-open calendar days across 23-hour and 25-hour DST boundaries. Relative dates used a fixed clock and explicit timezone.
- `pnpm install --frozen-lockfile --offline`, `pnpm typecheck`, `pnpm check:package`, and the existing Chromium renderer journey passed. Focused filter checks did not add a permanent test suite.
- The same private tarball type-checked and built in independent headless and styled Vite apps. The headless app emitted no CSS and the root imported in Node. The styled TypeScript check used Vite's bundler resolution. This was a build check, not a browser or SSR check of the packed apps.
- Popover follow-up: `pnpm typecheck` passed. In Chromium, **Filter by** and **Sort by** both measured 320 px at a desktop viewport and 288 px at a 320 px viewport. Filter by kept its width when the list became empty, used the same one-line no-match state as Sort by, and restored focus after Escape.
- Closeout review: extracted the shared query validation/page-transition helpers and reused the filter picker in Sort by. Fixed multi-choice changes to apply all visible keys together while preserving off-search selections. Re-ran the filter journey, evaluator cases, renderer journey, typecheck, and package lint. A focused keyboard check verified Enter with one matching choice, Ctrl+A for all visible choices, and sorting through the shared picker.

## Visual review still open

- [Filter by](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=8-71) uses one panel, with the SearchField directly above visible rows. The owner chose the shared **Sort by** width and one-line empty states over the compact specimen and its illustrated empty states. The stock HeroUI shell, list spacing and named Close button still differ from the specimen.
- The [value editor specimens](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=8-75) use a closed dropdown for Entity; the implementation shows search and results inline, with loading, retry and unavailable selections in the same panel. The no-input rule applies immediately rather than opening an informational None panel.
- The standalone select and multi-select presets use stock HeroUI triggers and the shared searchable picker; their style still needs owner review. No vendor patches or Figma layer changes were made.

## HeroUI Tabs follow-up

- Typecheck and package build/lint passed. The renderer and locale specs passed (5 Chromium tests). The new `/filters.html` check exercised narrow-screen arrow focus, Enter activation, a rejected controlled change, a subsequent accepted click, a stable grid node, and axe on the tab list and results panel.
- Compared the light filter playground at 1440 px and 390 px with the [A1 toolbar reference](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=8-63). The stock HeroUI pill strip has rounder corners than the specimen. The narrow toolbar wraps without horizontal overflow. No HeroUI overrides or Figma edits; visual acceptance remains open.

## Stock HeroUI follow-up

The owner rejected radius overrides in favor of [stock HeroUI control styling](../design.md). The default difference between Tabs and SearchField is expected. The cleanup also removed the playground's muted-color override, custom Settings hover styling, pagination arrow styling, and overrides on table headers and popover headings. Tableweave layout and search input sizing remain.

`pnpm typecheck` and `pnpm check:package` passed. Both locale tests and the Inventory renderer test passed in Chromium. The other two renderer tests reached their axe scans and failed on the stock HeroUI light theme's muted text on inactive tabs and secondary table column headers. The contrast checks were not relaxed.
