# Storybook playground checks

## Dogfood fixes

Local changes on `8ed8616`, HeroUI 3.2.9, synthetic Playground, agent-browser Chrome 156 and Playwright Chromium 159. Original recordings and follow-up screenshots: `dogfood-output/report.md` in the local workspace.

- **Precision:** `Effort < 2.0001` retained all 16 matches after reopening, blur, Apply and Enter. Numeric ranges kept both decimal endpoints. Arabic `٣` returned 24 matches for Effort greater than 3, and `3٥` became `35`. Checked Arabic-Indic and Eastern Arabic-Indic entry and paste, including date segments.
- **Dates and search:** The original build allowed a partially blank range to submit. With the fix, changing November 1–4 to start on the 2nd and clearing the end day kept 12 matches and disabled Apply. Enter left the editor open. Restoring the 4th returned 9. The rejected clear showed `unmatched-work-item` outside the inspector. Delayed acceptance preserved newer typing.
- **Selection:** With seven page-one selections, checking and unchecking TW-011 on page two changed both the accessibility log and bulk status to eight and back to seven. The page-two checkbox was then unchecked. Verified with client data and simulated server paging. React Aria supplies the separate grid announcement, including its Arabic-Indic digits.
- **Focus:** Removing a duplicate focused the neighboring rule's options; removing the last rule focused **+ Filter** at 1280 and 390 px. On phone Gallery page two, pointer activation focused the list, Space kept 11–20 of 48 and Tab reached TW-011. Keyboard paging retained the pager. The simulated server retry revealed the requested page.
- **Arabic:** At 320, 390 and 1440 px, both calendars fit seven weekday initials, kept full date names and navigated November → December → November with outward arrows. Left advanced a day; Right returned. At 320 and 390 px the builder showed both ends of November 2–5. Filter, sort, selection and results labels contained one count at 0, 1, 2, 3, 5, 10, 11 and 101. The new **Start here** link, Arabic task search, calendar shortcuts and both recovery actions worked in the static build under `/tableweave/`.
- **Checks:** `pnpm typecheck`, `pnpm check:package`, `pnpm build-storybook --quiet` with a temporary output directory and `git diff --check` passed. Twelve targeted `tests/playground.spec.ts` journeys passed against that build. The three new regressions failed on the original build for the expected precision, incomplete date and announcement reasons. After removing the unused direct number parser dependency, a frozen offline pnpm install passed. Two independent Vite consumers installed the same local tarball, type-checked, built and rendered both quickstarts. The headless bundle had no CSS.
- **Limits:** Acting on moving phone sheets sometimes encountered a detached control or early dismissal; a development check also surfaced a `flushSync` warning. Waiting for sheet focus before editing kept the parent open across eight consecutive changes at 320 and 390 px, with no warnings in the static build. No physical Arabic keyboard or phone, real IME, screen-reader speech, other browser engine, real backend or publication check.

## Keyboard refocus and Gallery retry

Working changes on `d7b3a68`, static Storybook over USB, physical Moto G35 5G, Android 15, Chrome in portrait. Mobile MCP reproduced the following issues before the fix and verified the same flows afterward.

- **Filter by:** With search focused, scrolling stopped at Work tags. After the fix, Work window and Code were fully visible above the keyboard in standalone and embedded Storybook.
- **Assignee → is any of:** After Load more, tapping search again showed only 47 of the final row's 112 device pixels. The full row now ends 50 device pixels above the keyboard without a swipe in both views. Selecting Sofia Costa returned eight records and the nested editor preserved the checkmark. In the embedded view, Effort greater than 10 also returned eight records with Apply above the keyboard.
- **Gallery → Fail before retry:** Tapping Next and then Retry update left TW-015 as the first fully visible reference. The same happened with TW-025 on page 3. The fixed build retained the prior range on failure, then showed TW-011 and TW-021 first on successful retries.
- **Chromium:** Four focused Playwright journeys covered Gallery retry, RTL table retry, phone filters and sorting. With synthetic keyboard heights, the final field and choice were reachable at 525px and 328px visible heights. Frame zoom at 200% alone added no inset. A controlled client fixture revealed the first card on delayed pointer acceptance and preserved the pager for keyboard activation after a rejected tap.
- `pnpm typecheck`, `pnpm check:package` and `pnpm build-storybook --quiet` passed. No iOS or cross-origin frame checks.

## HeroUI 3.2.9 and Load more

Local `feat/review` build based on `cd102df`, Moto G35 5G, Android 15, Chrome 148, portrait. The isolated HeroUI nested sheet clipped new options with the keyboard closed ([HeroUI #7160](https://github.com/heroui-inc/heroui/issues/7160)). The temporary empty list was a separate Tableweave issue.

- **Keyboard:** With a 525px visible viewport, standalone HeroUI supplied 312px of spacing and Tableweave added none. In Storybook's same-origin iframe, HeroUI supplied zero and the fallback covered the obscured 271px. Both views showed the Effort input and Apply together, and Assignee search, three options and Load more together.
- **Slow Assignee directory:** Watched the option elements on each animation frame through a 1.2s response. Both single- and multi-select retained the three original rows and went directly to six in standalone and embedded Storybook (83–87 samples per run). Aisha Khan stayed checked in the multi-select. Sofia Costa was reachable without scrolling.
- **Packed apps:** `pnpm install --frozen-lockfile --offline`, `pnpm typecheck`, `pnpm check:package` and `pnpm build-storybook --quiet` passed. Both quickstarts used the same local tarball (`sha256:7627d1d5380340a7eb86a4fd595bf4a725a78710f47af79bec7c92c2e28da59f`). Clean strict-peer installs, frozen reinstalls, TypeScript, Vite and Chromium rendering through Order 12 passed. Headless emitted no CSS and imported without styled peers. Vite warned about vendor `use client` directives in the styled app.
- A packed multi-select preset kept its choices and selection after a failed second page and through Retry. An overlapping ID appeared once. Starting a new search cleared prior results and ignored a late response from the old page.
- All 17 Chromium journeys in `tests/playground.spec.ts` passed after the desktop selection check was updated to wait for focus to return to Sort after Escape. The first run had timed out waiting for the bulk bar. Rechecked selection feedback and client and delayed server Gallery paging on the Moto. No iOS or cross-origin frame coverage.

## Mobile review on Android

Initial `feat/review` checks before the HeroUI upgrade and change from two to three choices per page. Served the local static build over USB to a physical Moto G35 5G running Chrome 148. The portrait viewport was 432 CSS px wide; the keyboard reduced visible height from 837 to 525 px.

- Standalone and embedded Storybook: entered 10 in **Effort → greater than** and tapped Apply above the keyboard. The sheet reported eight results. **Assignee → is any of** showed search, both choices and Load more. Reopening the selected value and loading twice exposed all six names without a swipe. Choosing Aisha Khan and Alex Morgan returned 16 records.
- **Review selected** showed two selections near the toolbar, updated to one after deselection and disappeared on clear. Applying a date filter and choosing Blocked left one disabled card and no stale notice. Simulated server paging distinguished one selected ID from zero loaded selections.
- Gallery **Next page** revealed TW-011 first in the embedded client and after the standalone simulated server response. During the delay, retained cards shortened when their actions were withheld. A separate Chromium check kept the pager in view for keyboard activation, rejected paging and Table layout.
- `pnpm typecheck`, `pnpm build-storybook --quiet` and six focused Playwright journeys passed (server delays, phone filters, phone sorting, Auto, narrow locales and bulk selection). The bulk journey waits for the Actions sheet to receive focus before invoking Review. No iOS or cross-origin frame coverage.

## PR 28 stability checks

- On `64bc289`, a synthetic two-record table in a 646 × 200px `overflow: auto` panel switched layouts 59 times in 60 Chromium frames. With classic scrollbars enabled, the grid had 631px and shorter cards had 646px. With the fix, the same panel stayed in Gallery for 60 frames. Widening to 655px restored a 640px grid. In a taller panel without the scrollbar, 639px showed Gallery and 640px showed Table.
- At 390 and 1024px, a synthetic remote single-choice rule and multi-select preset showed a replacement name and then “Unavailable” in the summary, selected option and retained selection after searching. Label updates did not call the loader again. Replacing the loader without supplying any labels removed the remembered names. This checked renderer behavior with synthetic data, without a real authorization service.

## Compact toolbar

- Accent color follow-up: in the rebuilt Playground, Chromium reported the same blue SVG gradient color for all five pending field types. Each followed a custom `--accent` and returned to its original muted icon after completion.
- Preset feedback correction on `aa4b173` plus working changes: typecheck, the static build and the Playwright server-delay, pulse and bulk journeys passed. In Chromium, search, select, multi-select, date and date-range requests each showed one spinner inside the field and cleared it without moving controls. The server journey also checked focus and Clear search, the accepted Region label and the restored chevron.
- For the overlap check only, a browser-local mock changed the held tab request's target to search. In English and Arabic the spinner moved between search and the toolbar as selection, resizing and clearing covered or revealed the field. Only one spinner was mounted throughout.
- Search sizing follow-up on `aa4b173` plus working changes: typecheck and the static build passed. In Chromium, a 330px table fit two 144px fields with an 8px gap; at 329px they stacked. A 374px table gave search 177px and Region 155px. Resizing the table retained focus and typed text in English and Arabic. Reversing the rendered fields in the DOM kept search wider. Confirmed the shared row in the Storybook phone preview.
- At 320px, 390px and 462px canvas widths, selection left the tools in place and made only overlapped presets inert. Clearing restored search focus with search first. Checked search alone, equal choice/date widths without search, and the default desktop layout.
- Working tree based on `aa4b173`: six focused Playwright journeys passed for simulated server delays, RTL paging retries, tab refresh, phone filters, phone sorting and bulk selection. After widening the bar, reran `pnpm typecheck`, `pnpm build-storybook --quiet`, `git diff --check` and the bulk-selection journey successfully.
- Chromium at 320–1440px: the floating bar used 12px gaps and kept the toolbar buttons in place. At 350px it covered two adjacent fields; widening to 600px made the second usable again. Clearing restored both. Without app actions, only the count and × appeared. **Review selected** dismissed the sheet and preserved selection. English and Arabic touch checks confirmed focus return after dismissal. Scoped axe scans of the selected toolbar and Actions sheet found no WCAG 2.0/2.1 A/AA violations.
- Search alone occupied a full compact row. Search and tab refreshes showed one inline spinner with stable controls. Closing Settings during a Load limit request moved progress back to the toolbar. At 320px page requests showed progress beside the pager summary in English and Arabic.
- HeroUI small buttons measured 36px high on 390px and 462px canvases and 32px at 1440px, with 16px icons and 12px corners. Settings sheet entries and Done remained 44px high.
- **Start here → Compact toolbar** opened a 462px canvas. With a 1440px viewport, resizing the table alone preserved search focus and text, and Sort kept its desktop popover.
- Simulated tab and sort requests showed one visible spinner without shifting controls in English or Arabic. At 320px keyboard navigation revealed the last tab clear of the scroll arrow. A scoped toolbar axe scan found no WCAG 2.0/2.1 A/AA violations. Touch was emulated; no physical-device review.

## Phone settings

- Working tree based on `c0e23f2`: `pnpm typecheck` and `pnpm build-storybook --quiet` passed. Focused Playwright journeys covered bulk selection across layouts, narrow localized cards, simulated server paging, phone filters and phone sorting.
- Chromium: **Start here → Phone settings** opened a 390px canvas. Switched from Gallery to Table, changed switches and revealed a column. Done, Escape and emulated swipes returned focus one level at a time. Resizing across 640/641px closed the editor and retained the column change. Checked desktop Back navigation, disabled Load limit without pagination and a rejected page-size proposal.
- During a simulated server change from 10 to 25, the disabled **Loading…** action followed Load limit back to Settings. Closing Settings returned progress to the preset area. Reopening showed **Done** when the new page arrived, with 25 cards.
- Reviewed Arabic menu arrows and Layout at 320px and the scrollable column list at 360px height. Scoped axe scans of Settings and all three editors reported no WCAG 2.0/2.1 A/AA violations. No physical-device or screen reader review.

## Phone sorting

- Working tree based on `c0e23f2`: `pnpm typecheck` and `pnpm build-storybook --quiet` passed. **Start here → Phone sorting** opened a 390px canvas. In Chromium, the first direction opened the rules view, a second field used a nested picker and changing the primary direction preserved the secondary rank after switching to Table.
- Checked single-field replacement, Back, Escape, rejected sorting, individual removal, reopening, the final available field, and resizing across 640/641px. After adding the last field, focus moved to its direction when the add button disappeared. Closing during a server sort moved progress to the toolbar.
- Footer follow-up: the phone filter and sort journeys passed. With a simulated server request at 390px, the disabled **Sorting…** button showed a spinner while Close remained available. **Done** returned focus to Sort without displaying a count or starting another refresh.
- Reviewed 320px Arabic and 390px English layouts, including a 360px-high viewport. Scoped axe scans of the field picker, applied rules and nested direction list reported no WCAG 2.0/2.1 A/AA violations. Touch was emulated; no physical-device or screen reader review.

## Gallery with mobile filters

Merging `e99321b` into `94b62f3`: typecheck, the static Storybook build and four focused Chromium journeys passed (server refresh, nested phone filters, narrow localized cards and bulk selection across layouts). With simulated server responses at 390px, **Effort greater than 10** showed disabled loading feedback, then **Show 8 results**. Closing the sheet revealed eight cards. Widening to 1050px preserved all eight matches in Table.

## Phone filters

- Vertical spacing follow-up: the static build and phone Playwright journey passed. In touch-emulated Chromium at 390×844, 320×568 and 390×360, rule and footer buttons measured 44px tall. The footer stayed visible with two rules while the short sheet body scrolled. Checked the last option in the nested field picker, dismissal, the expanded Close target and the 320px Arabic layout. Physical device insets were not tested.
- Results footer: before implementation, a Chromium prototype at 390×844, 320×568 and 390×360 put the off-screen pager total in the sheet. The second action added 48px and preserved the space for one rule at all three sizes. This was a layout and interaction check, without a user study.
- After implementation, typecheck, the static build and the manager and phone Playwright journeys passed. In **Phone server results**, **Effort greater than 3** showed a disabled **Loading results…** with a spinner, then **Show 24 results**. Both buttons were 350px wide at 390px. Tapping the action restored focus to Filters and the pager read **1–10 of 24**. Also checked 0, 8 and 48 client matches and a disabled **Results unavailable** on retained failure.
- Working tree based on `9569db7`: `pnpm typecheck` and `pnpm build-storybook --quiet` passed. Four Playwright journeys passed under `/tableweave/`: public manager, preset ownership, simulated server transitions and phone filters. The phone check also passed after adding the pre-hydration CSS guard.
- **Start here → Phone filters** opened a 390px canvas. The regression check waits for HeroUI to move focus after entry and finish dismissal before using the underlying controls. Earlier automation that targeted moving sheets intermittently encountered inert or detached controls.
- Chromium checks covered cancelling an edit, reopening, Clear, duplicate, Match any, last removal and resizing at 640/641px. In the simulated server flow, progress moved from **+ Filter** to Filters on close. Emulated touch and reduced-motion checks confirmed Escape kept both selected Labels; a rejected proposal added no rule. Checked the 320px Arabic layout and 1440px desktop bar. An axe scan scoped to the empty sheet and nested field picker reported no WCAG A/AA violations for the selected 2.0/2.1 tags. No physical-device or screen-reader review.
- First-rule follow-up: typecheck, the static build and the updated phone journey passed. **Filters → Effort → greater than → 10** opened the rules view in the same sheet with eight results. **+ Filter** opened a second sheet; cancellation restored focus. Reopening after Clear started at **Filter by**. Chromium also checked rejection and adding two Labels as the second rule with emulated touch. Focusing the sheet on entry kept the page at its original scroll position.

## Gallery and layout selection

- Working tree based on `9569db7`, Node 24.22.0 and pnpm 10.13.1: typecheck, package build and `publint`, and the static Storybook build passed. Served under `/tableweave/` in Chromium.
- At 320 and 390 CSS px, the Playground showed one card per displayed record with no page overflow. Checked a wrapping updated title, readable status, emulated touch Open, Escape focus return, keyboard Replace, mixed selection, disabled blocked records and select/deselect across two pages. Reviewed the English and Arabic picker and the localized date within English sample content.
- In a wide window, resizing the table container from 640 to 639 px switched from grid to list. With search, status and descending effort sort active, the second simulated server page kept its three IDs, selection, query and last proposal. Switching during a delayed page request preserved its original deadline and disabled obsolete selection and actions. A manual choice, including pressing the current default, survived resizing. Verified multiple columns on widening Gallery.
- Checked recovery, hidden table-only controls, restored checkbox values, focus when a resize removes the focused setting or record, and table-only behavior with Gallery disabled. Server pages were simulated. No physical-device or screen reader session, real backend or visual sign-off.
- Six focused Playwright journeys passed initially. After the framing refactor, reran the three covering the workspace, narrow canvas and selection; all passed. At 320 px LTR, 390 px RTL and 1440 px LTR the toolbar, cards and pager shared both edges. Gallery had a 1 px toolbar border and no outer or footer border. Verified the open builder at 1440 px, loading and empty results at 390 px, and restoration of the Table frame and footer divider at 320 and 1440 px.

## Retained rows and loading placement

- On the working tree based on `65b3127`, `pnpm typecheck`, `pnpm check:package`, `pnpm build-storybook`, and five focused Playwright journeys passed against the static build under `/tableweave/`.
- Compared a body spinner with a skeleton in the narrow Playground and moved paging feedback from the wrapped toolbar to the pager. Chromium verified delayed and superseded requests, stable retained column widths and pager position with wrapped actions, keyboard focus, a centered initial state, and both blocking and retained failures with Retry. Checks used 320px and 390px narrow canvases and a 1440px desktop canvas, in English and Arabic.
- One-off checks covered accepted search, tab, choice and date labels, page-size feedback, same-query refresh with selectable rows and no presets, and progress with `refreshEffect="none"`. An immediate response left no spinner in the DOM. Reduced motion made the pulse static; in normal motion a superseded request kept the animation running and success faded the treatment out over 150 ms.
- Reviewed the light and dark row surfaces with foreground opacity unchanged. Checked live-region roles and text in Chromium; announcements were not listened to with a screen reader. The responses were browser simulations.
- Placement follow-up: Chromium confirmed that **+ Filter** and **+ Add sort** still open their pickers during refresh. Closing the rules bar moves progress before Filters. The desktop tabs check measured the usual 8px gap before the next preset. At 1440px LTR and 390px RTL, preset rectangles did not move during requests, and covering the trailing slot moved progress to the grid.
- Opacity follow-up: Used the two-second easing curve and fade-out/fade-in shape from [Tailwind's pulse example](https://tailwindcss.com/docs/animation#adding-a-pulse-animation). A shallower fade protects readable data: sampled light-theme Ready badge contrast was 4.84:1 at full opacity and 4.56:1 at 97%. The stock dark In progress badge was already below 4.5:1 at full opacity.
- Typecheck, the static build, and two focused Playwright journeys passed for the opacity and Load limit follow-ups. Chromium sampled pulse at 100%, 97%, and 100% across one cycle, checked constant dim and unchanged `none`, and verified full opacity on success or failure. Headers, toolbar controls, and pager stayed at full opacity. Load limit used the same trailing slot as tabs with no second spinner and kept the previous pager range until success; a table with only a search preset used the pager fallback.
- Pulse preview follow-up: **Watch the pulse** opened the static Playground on a retained page without waiting or changing a control. Chromium captured the full and 88% opacity frames at 1440px; the sample status badges measured at least 10:1 in light and dark at the midpoint with the Playground's foreground tokens. At 390px RTL with reduced motion, rows held at 90% opacity. Typecheck, Storybook build, and three focused Playwright journeys passed.
- Data-cell follow-up: **Watch the pulse** now holds a tab refresh with a single spinner after the last preset. Chromium sampled data-cell content at 100%, 70%, and 100%; the body, cells, dividers, selection and action controls retained their appearance. At the midpoint, the lowest measured example badge contrast was 5.5:1 in light and 7.58:1 in dark. At 390px RTL with reduced motion, only cell content dimmed. Typecheck, static Storybook build, four focused Playwright checks, and direct checks of all three effects passed.
- Pulse preview interaction: The in-app browser reproduced **Ready** being selected while `1–10 of 48` stayed on screen indefinitely despite the five-second footer. After the fix, the same click exited the hold, kept focus on **Ready**, and completed at `1–10 of 16`. **Resume results** in the standalone canvas stopped the spinner, kept `1–10 of 48`, and focused **Live table**. Typecheck, the static build, and three focused Playwright journeys passed.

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
