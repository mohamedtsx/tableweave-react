# Storybook playground checks

## GitHub Pages publication

- Rebuilt source revision `7b025de`, passed all seven Chromium journeys on the local subpath build, and reviewed the static files for source maps, symlinks, and targeted private-content matches before publishing.
- Published only the static artifact and license notices from `gh-pages` commit `1d40fa2` ([successful GitHub Pages run](https://github.com/mohamedtsx/tableweave-react/actions/runs/48374445015)). Chromium opened the [public URL](https://mohamedtsx.github.io/tableweave-react/), loaded the 48-record workspace, and followed the guide’s Retained results link without asset failures. No changes to `main`, `develop`, or npm.

## Controls headings

- On the working tree based on `4308837`, `pnpm build-storybook` passed. Chromium confirmed that the four 18px, weight-800, dark navy titles fit at 960px and that Enter and Space collapsed and reopened the first group without losing focus. After the capitalization follow-up, a rebuild and a reload of the static manager under `/tableweave/` confirmed sentence case on all four titles and unchanged size and weight. No separate test was added.

## Playground defaults

- On the working tree based on `4308837`, `pnpm build-storybook` and both focused Chromium journeys passed. Work tags and Work window started unchecked in Controls; enabling Work window preserved its shortcuts and their independent clearing at 390px. The new primary Restore button initially failed contrast with the stock HeroUI accent; the narrow canvas axe check passed after darkening the Storybook-only accent token.

## Public Storybook preparation

Checked the working tree based on `1c939aa` with Storybook 11.0.3, Node 24.22.0, pnpm 10.13.1, Chromium, and the synthetic Project Work fixture.

- `pnpm install --frozen-lockfile --offline`, `pnpm typecheck`, `pnpm check:package`, and `pnpm build-storybook` passed. The static index contains one workspace and one guide. A targeted output inspection found no source maps or matches for the checked local paths, internal Notion references, or legacy repo name. A fresh tarball excluded stories, Storybook config and build output, and tests.
- `pnpm check:renderer --workers=1`: **7 passed** against the static build under `/tableweave/`. Covered the manager guide and retained-page link after reload, default reset, preset ownership, renderer switching with retained selection, narrow RTL keyboard focus, date presets, and simulated request handling. One-off Chromium checks verified the other three guide links and located the first table row at 421px in the 390×844 manager viewport.
- Scoped axe checks found no violations on the default desktop canvas or 390px fallback canvas. The contrast fix uses Storybook-only HeroUI theme tokens. It is not a full audit, stock package contrast fix, other-browser check, real backend test, or approval to publish.

## Populated server example

- `pnpm typecheck` and the focused Chromium server journey passed. The journey starts with a zero-match search and an empty fixture, opens **Server example**, verifies the first record and `1–10 of 48`, then exercises paging, held results, retry, and scope restore.
- A separate Chromium check through the local Storybook manager confirmed that **Data mode** preserves an empty scenario, **Server example** restores records after either **Empty dataset** or **No matches**, and **Reset playground** returns to populated client mode.

## Server request lifecycle

- `pnpm typecheck` and the focused Chromium server journey passed. With a controlled browser clock, the journey verified initial loading without rows or pager, retained rows and range during pagination, cancellation of a superseded search, and manual hold, retry, and scope restore.
- A one-off Chromium check through the local Storybook manager verified that entering server mode and changing the page size use delayed requests, and that scope loss cancels a pending filter request. These are browser-simulated responses, not HTTP evidence.

## Unified workspace

Checked the working tree based on `886a510` with Storybook 11.0.3, Node 24.22.0, pnpm 10.13.1, and synthetic Project Work data.

- `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm check:package`, and `pnpm build-storybook` passed. The static index lists only `playground--workspace`. Chromium opened it from the manager at a subdirectory URL and verified hold-page and reset without a backend.
- The local manager initially went blank because the running dev server still referenced removed addon bundles. Restarting Storybook on port 6006 fixed the original workspace URL. The Review browser rendered the live table and `1–10 of 48`, with no failed requests after reload.
- `pnpm check:renderer --workers=1`: **4 passed** in Chromium. Covered controlled rejection and acceptance, sorting with selection, preset ownership changes and editor seeding, held server rows and pager facts through a failed update, scope loss and restore, reset, and switching renderers at 390px. A separate 390px check confirmed Arabic and French fallback preserve the current search, displayed page and selection without document overflow.
- An axe scan of the default canvas still reported [stock HeroUI contrast issues](slice-3-filters.md#stock-heroui-follow-up) in tabs and table headers. No renderer or theme changes were made. This is not visual acceptance or cross-browser or real-HTTP evidence.

## UI worktree integration

- The Chromium regression in `tests/playground.spec.ts` opened Settings while bulk controls were visible at 390px, toggled both Layout settings by keyboard, and verified focus return and retained row selection. The Updated column showed November 1 and November 2 for consecutive instants on either side of local midnight in New York.
- In the same journey, rejection of a choice-preset clear kept the menu, choice and row selection. Acceptance dismissed the menu, returned focus to its trigger, and reset row selection and results according to the criteria-change contract.

## Preset repair

- On the working tree based on `2f20019`, `pnpm typecheck`, `pnpm build-storybook`, and all six `pnpm check:renderer --workers=1` Chromium tests passed. At 390px with the browser clock set to January 2027, both neutral date calendars opened in November 2026. The Work window shortcut matched 14 rows; adding Planned day narrowed them to 3. Clearing the presets individually restored 14 and then 48 rows.
- A separate Chromium check verified the Work tags multi-select: Design and Platform together matched 32 rows, and clearing restored 48. The existing journeys exercised status tabs, search, and the Region select.
- The tab layout follow-up used the 320px canvas in English and Arabic. Tab labels stayed on one line; overflow was contained to the tab list with no page overflow. Arrow navigation and Enter activation still worked in both directions.

## Earlier migration (historical)

The catalog's stories, HTTP fixture, and tests are no longer in the working tree.

Checked the migration working tree based on `886a510` with Storybook 11.0.3, Vite 8.4.1, Node 24.22.0 and pnpm 10.13.1. All demo records were synthetic.

- Frozen install, TypeScript, package build and `publint` passed. The tarball excludes the catalog and its build output. Separate consumers installed the same tarball and passed type and import smoke checks: the headless one without styled peers, and the styled one with the documented peers and pnpm's default resolution of HeroUI's own peers. Turning off peer installation for the styled consumer explicitly left those upstream peers unresolved.
- The static Storybook built and served from a subdirectory. Chromium followed the overview into the manager's Project Work canvas, found Controls and viewport tools, toggled a headless column, recovered from the initial error story, and showed the RTL story at 390px without document overflow. The static server story paged, searched, revoked access, opened an empty dataset, and restored work without sending an API request.
- The development canvas received HTTP 200 from `/api/project-work` and rendered `1–10 of 57` in Chromium. Earlier runs against a cold or concurrently rebuilt dev server hit canvas startup timeouts. Generated build and test output is now ignored by the dev watcher.
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:6006 pnpm exec playwright test --workers=1`: six passed in Chromium, including both locale journeys, the inventory drawer, and all three real-HTTP server journeys. The preset and Project Work journeys reached their final axe checks and reproduced the two pre-existing stock HeroUI contrast failures.
