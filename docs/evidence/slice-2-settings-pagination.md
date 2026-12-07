# Slice 2 increment: Settings and pagination

Checked on the local `develop` working tree based on `d9f1d89`, using the synthetic 128-row Project Work playground and Chromium.

- `pnpm typecheck` and `pnpm check:package` passed.
- `PLAYWRIGHT_BASE_URL=http://localhost:5173 pnpm check:renderer` passed against the running playground. The existing journey covers keyboard operation, Settings dismissal and focus return, same-ID replacement, column visibility, and page-scoped selection across page and size changes. The scoped axe scan found no violations in the final table state; this is not a general accessibility audit.
- A one-off 360 px viewport check confirmed the Settings panel fits, numbered navigation reaches `121–128 of 128`, and Next disables there without page-level horizontal overflow.

Compared with the [Settings panel](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=219-148346) and [pager](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=110-6957). Settings shows the actual available columns and one visibility action per column rather than the specimen's paired Hide/Show examples. The stock HeroUI popover differs in corner radius and title typography; the pager uses HeroUI's default accent instead of the specimen's blue. No HeroUI overrides were added and exact visual acceptance is still open.

Sorting and recovery were not included in this initial increment; see their [follow-up](#sorting-and-client-recovery). No broader suite or fresh packed-consumer run was performed for this increment.

## HeroUI renderer review

After owner review, the styled entry switched from native table markup to the public HeroUI Table with its `secondary` variant. On the same Chromium fixture, the variant passed the chip contrast check, but the stock muted column labels still failed. The playground darkens HeroUI's `--muted` token in its light theme. The package does not set that token or override component selectors; other app themes were not verified.

The existing renderer check passed without skipping contrast. It also verified grid arrow navigation, same-ID row replacement, visibility changes, and select-all/deselect-all on page two without changing page-one selection. Type checking and the package build passed. At 360 px the grid and pager did not overflow the page, and the last page remained reachable.

The [reviewed table specimen](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=85-7594) has a square, taller header band and taller rows. HeroUI's stock secondary header is rounded with dividers and more compact rows. The demo also has a selection column and fluid column widths. No component styles or Figma layers were changed to close those gaps; exact visual acceptance remains open.

## Settings redesign

The owner replaced the original flat Settings panel with Property visibility and Load limit. Both use the shared [value-editor shell](../design.md#reusable-styled-controls), with the matching title metrics and close glyph. The editors apply immediately and render no Apply footer. The shell can render an Apply footer when a later editor supplies a commit action.

`pnpm typecheck` and the focused Chromium renderer journey passed. The journey verified the checked and locked required column, visible-count updates, Escape and close-button focus return, keyboard radio selection, and the page-one reset without losing selected rows. The existing final-table axe check remained enabled. A desktop and 360 px check confirmed both dialogs fit and the close asset renders. The optional Apply footer is not exercised by Settings. No Figma layers were edited.

## Settings drill-down

The follow-up uses a single anchored popover instead of side-by-side dialogs. The existing Chromium journey and `pnpm typecheck` passed. The journey checked Back focus restoration, Escape from the editor, reset to the menu on reopening, and preservation of immediate edits and row selection. A separate check at 1120 px and 360 px verified both views stay within the viewport and at the same horizontal anchor.

## Source layout refactor

The local `develop` working tree moved Settings, pagination, grid composition, and shared UI to the [approved source layout](../architecture.md#source-layout), with no public import changes. `pnpm typecheck`, a clean `pnpm check:package` build, and the existing renderer journey (including scoped axe) passed. The original Vite process cached the old CSS export path; the renderer passed against a fresh Vite process without a code or test workaround.

Two independent Vite apps outside the repo type-checked and built from the same tarball with no source aliases. The headless app imported the root in Node without styled peers and emitted no CSS. The styled build resolved `tableweave/heroui.css`, all of its colocated styles, and both SVG masks. The styled app used pnpm's default peer handling; disabling automatic peer installation exposed missing upstream HeroUI peers. No vendor patches, new tests, or publication. This was a structure and packaging check, not new visual acceptance.

## Sorting and client recovery

Verified on the local `develop` working tree based on `63a73d9` with the synthetic 128-row Project Work playground. `pnpm typecheck`, `pnpm check:package`, and the existing Chromium renderer journey passed. A focused Chromium check covered field search, Escape and focus return, single-rule replacement, secondary order across a page boundary with tied primary values, page reset, preserved selected IDs, and read-only header metadata. The primary header uses its public ref to set `aria-sort`: the installed HeroUI/React Aria column does not forward it on non-interactive headers.

The same check exercised initial loading/error without stale rows or totals, retained same-query selection, disabled selection on obsolete results while retaining checked rows and the previous page summary, Retry, and separate empty and no-results messages. At 360 px the Sort panel fit without page overflow, its icons measured 16 px, and scoped axe checks passed for applied sorts and the retained-error banner. No broader suite or new packed-consumer install was run. Recovery examples use simulated app states, not requests; response races and scope loss remain server-recipe gates.

Compared with the [Sort flow](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=72-15870) and [recovery handoff](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=209-2596). The implementation uses the shared 320 px rounded shell with a close button instead of the smaller, squarer Sort specimens, and retains stock HeroUI button, search, and list styling. Recovery uses generic library copy rather than Project Work-specific scenario titles. No vendor or Figma edits were made; exact visual acceptance is open.
