# Slice 4 increment — Selection eligibility

The Project Work playground uses an app-defined `selectable` predicate. `TW-012` remains visible and keyboard-navigable, but cannot be selected. TanStack owns the selected IDs; the HeroUI grid replaces only the eligible IDs on the displayed page.

- `pnpm typecheck` and the existing Chromium renderer journey passed. The journey verifies that Space and Select all skip an ineligible row, the header is checked when all eligible rows are selected, and page toggles and page-size changes preserve off-page IDs. Its scoped axe scan found no violations.
- A focused Chromium check confirmed that the header checkbox is disabled on a page without eligible rows and that obsolete retained results preserve, but cannot change, their selection.

The floating bulk surface and details followed in the [Slice 4 closeout](slice-4.md). No new visual treatment or Figma layer changes were made in this eligibility increment.
