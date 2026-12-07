# Slice 4 — Bulk actions and record details

The styled table now anchors an opt-in selection bar over A1 only. Its count reflects selected IDs across pages; app actions receive only loaded selected records alongside those IDs. The Details button opens app-owned content by stable ID. The Inventory fixture used for these historical checks exercised both public APIs against a different row shape, columns, eligibility predicate and presets without changing the controller.

## Verification

- `pnpm typecheck` and `pnpm check:package` passed (TypeScript build and `publint`). Clean external tarball installs remain a release check.
- `PLAYWRIGHT_BASE_URL=http://localhost:5173 pnpm check:renderer` passed in Chromium with HeroUI 3.2.8 and React 19.3.1. Project Work checked eligible-page selection, off-page counts and Settings. Inventory exercised arrow/Tab/Enter to open details, replacement of the open record, Escape to the opener, and focus fallback after deletion. Scoped axe scans found no violations.
- Focused Chromium scenarios on `/inventory.html` checked cross-page action payloads, overlapping presets becoming inert while uncovered search remained usable, and Clear selection restoring the active preset without changing its value or the open builder. The row action did not open Details. The drawer filled a 390 × 765 viewport without page-level horizontal overflow.
- Focused Chromium scenarios on Project Work checked logical-end placement in RTL, Close focus return, the app's `busy` handling during refresh, and dismissal on obsolete or blocking results. Obsolete results retained the count without exposing bulk or row actions; blocking results hid rows and bulk controls, and returning to ready restored selection.

## Visual review

The [floating selection and details specimens](../design.md) informed the layout, not bespoke control styling. The preview uses a compact count pill and stock HeroUI buttons and drawer; the selection bar grows with app actions rather than matching the specimen's fixed example dimensions. In RTL the drawer rests at the logical end, but HeroUI's stock horizontal animation still uses a physical direction. Final Figma visual acceptance remains open, including the [earlier styled differences](slice-3-filters.md). No Figma layers or vendor files changed.

## Floating bar follow-up

The first version overlapped A1 in the same CSS grid cell, so the bar could still change toolbar size. The follow-up positions it outside the toolbar flow. Chromium measurements at 1180, 390, and 320 px confirmed identical toolbar, preset, builder, and grid bounds before selection, with the bar visible, and after Clear. The check covered Inventory with an open builder and Project Work without presets. At 320 px, a synthetic set of extra app buttons scrolled inside A1 as they received keyboard focus, while Clear remained visible. TypeScript and the existing Project Work renderer journey (including its scoped axe scan) passed.
