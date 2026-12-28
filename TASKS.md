# Delivery queue

**Storybook 0.1.8 — published:** [CI and deployment](https://github.com/mohamedtsx/tableweave-react/actions/runs/52254344376) passed all 21 checks. The [live Playground](https://mohamedtsx.github.io/tableweave-react/) includes Arabic tasks and the updated guide for Gallery sizing, page progress and custom buttons. The guide now uses lists because Storybook displayed the scenario table as raw Markdown.

**0.1.8 public preview — published:** [npm](https://www.npmjs.com/package/tableweave/v/0.1.8) `latest` and `preview` both resolve to `0.1.8`. The [GitHub release](https://github.com/mohamedtsx/tableweave-react/releases/tag/v0.1.8) and registry downloads matched the [verified archive](docs/evidence/0.1.8-preview.md). A fresh anonymous `npm install tableweave` passed.

**[Page progress (#37)](https://github.com/mohamedtsx/tableweave-react/issues/37) — verified locally:** Table and Gallery show the [accepted destination](docs/behavior.md#recovery-and-server-boundary) while retaining the displayed page. Typecheck, package lint and three focused Playwright journeys passed. Chromium checks covered keyboard focus, both ellipses, English and Arabic status updates, fallback, retry and phone Gallery. With `3d22bec` and the #34 and #35 changes together, all nine slots fit at 390px in LTR and RTL and stayed in place while loading.

**Dogfood fixes — verified locally on `feat/review`:** Addressed all ten findings, starting with numeric precision, incomplete dates and cross-page selection totals. Fixed rejected-search feedback, rule and Gallery focus, Arabic calendars, digit entry and count wording. Added compact Arabic ranges and a localized story alongside the mixed-language workspace. [Desktop and phone checks](docs/evidence/storybook.md#dogfood-fixes) include 12 Playwright journeys and both packed quickstarts. No publication.

**Mobile follow-up — verified locally on `feat/review`:** The last field and loaded Assignee choices remain reachable above the keyboard. Gallery reveals the first card after a successful paging retry. [Moto G35 and Chromium checks](docs/evidence/storybook.md#keyboard-refocus-and-gallery-retry) passed. [PR #33](https://github.com/mohamedtsx/tableweave-react/pull/33) targets `develop`. No publication.

**[Gallery width (#35)](https://github.com/mohamedtsx/tableweave-react/issues/35) — verified locally on `32586c0` with this fix:** A single [Gallery column](docs/behavior.md#gallery) fills the available width by default. Typecheck, package lint and four focused Playwright checks passed. Chromium confirmed the 576 and 616 px thresholds, explicit caps in LTR and RTL, sparse rows, server HTML and unchanged query, page and selection on resize in the simulated server Playground.

**HeroUI 3.2.9 and Load more — verified locally on `feat/review`:** Standalone sheets use HeroUI keyboard spacing. The same-origin frame fallback covers Storybook. Existing choices stay checked and visible as the next page loads. [Moto, retry, search and packed quickstart checks](docs/evidence/storybook.md#heroui-329-and-load-more) passed. Reported the separate clipping issue in [HeroUI #7160](https://github.com/heroui-inc/heroui/issues/7160). No Tableweave publication.

**[App button (#34)](https://github.com/mohamedtsx/tableweave-react/issues/34) — verified locally:** On `32586c0` plus this change, typecheck, package lint and both packed quickstarts passed. The [app button example](docs/usage.md#use-your-app-button) passed packed typechecking with Bundler resolution and server rendering. HeroUI 3.2.9 exports did not resolve under NodeNext. Desktop and phone Chromium checks in local Storybook covered [per-table isolation](docs/behavior.md#built-in-buttons), overlays, focus return, keyboard, rapid taps, disabled and pending states, reduced motion and sizing. No publication.

**Mobile review — verified locally on `feat/review`:** Numeric and Assignee editors stay above the keyboard, loaded choices fit, Playground selection feedback tracks changes, and mobile Gallery paging reveals the first card. [Moto G35 and Chromium checks](docs/evidence/storybook.md#mobile-review-on-android) passed. No publication.

**Storybook 0.1.7 — verified locally:** Updated the guide and Controls. On `ef5e007` with these changes, `pnpm build-storybook --quiet` passed. Chromium followed **Start here → Layout preferences**, kept Phone and Desktop choices separate and restored Auto on each. Reviewed the static file list and checked for local paths and credentials. [Publication checks](docs/verification.md#publish-the-storybook-from-develop) cover the live workspace and guide.

**0.1.7 Gallery and Settings — verified locally:** [#31](https://github.com/mohamedtsx/tableweave-react/pull/31). Owner approved the first-paint fix, removal of whole-table reset, Auto last and selected by default, merge to develop and a public preview release. [Candidate checks](docs/evidence/0.1.7-preview.md) cover both changes. Verify CI and published archives before handoff.

**0.1.6 preferences and Gallery sizing — published:** [PR #29](https://github.com/mohamedtsx/tableweave-react/pull/29) merged after CI. Both npm tags and the GitHub archive matched the [verified preview](docs/evidence/0.1.6-preview.md).

**0.1.5 npm public preview — published:** Both `latest` and `preview` resolve to [tableweave@0.1.5](https://www.npmjs.com/package/tableweave/v/0.1.5). A clean anonymous `npm install tableweave` matched the [verified release tarball](docs/evidence/0.1.5-preview.md).

**PR #28 stability fixes — verified locally:** Gallery accounts for width gained when the grid scrollbar disappears. Preset and rule labels follow current app values and drop remembered names when the loader changes. [Chromium checks](docs/evidence/storybook.md#pr-28-stability-checks) covered the 646px scroll panel, normal breakpoint crossings and remote labels. Typecheck, package lint and the Storybook build passed.

**Integration skill follow-up — updated locally:** The [skill](.agents/skills/tableweave-integrate/SKILL.md) covers responsive layouts, restoring remote labels and keeping open pickers stable. [Compared npm capabilities, typechecked the examples and checked the copied links](docs/evidence/tableweave-integrate.md#responsive-integration-follow-up). A live consumer interview remains unverified.

**Mobile integration — verified locally:** Merged the single-operator shortcut from `7cddbd0` into the shared rule editor. With Team restricted to `is` in a browser-only fixture at 320, 390 and 1280px, Chromium confirmed direct option search focus, Back on add and edit, and fixed operator text in the applied rule. Typecheck, package lint and the Storybook build passed.

**Preset loading feedback — verified locally:** Search, choice and date presets replace their muted icons with accent-colored spinners while pending. Tabs and covered or unavailable targets use the shared fallback. [Chromium checks](docs/evidence/storybook.md#compact-toolbar) covered all five field types, focus, completion and the floating selection bar.

**Playground preset order — verified locally:** In the rebuilt 390px phone preview, Region appeared before Search work on the same row, with search wider. Apps retain their configured order.

**Compact search sizing — verified locally:** Search grows alongside a select and stacks when the pair no longer fits. [Chromium checks](docs/evidence/storybook.md#compact-toolbar) covered both field orders, resizing, RTL, focus and floating selection. Visual review pending.

**Responsive toolbar and bulk actions — verified locally:** Compact presets sit above the small toolbar buttons and shared inline refresh indicator. Select a card in **Start here → Compact toolbar** to review the floating count, secondary Actions button and ghost ×. Typecheck, the static build and [focused Chromium checks](docs/evidence/storybook.md#compact-toolbar) passed. Visual review pending.

**Mobile Settings — verified locally:** Settings uses the shared sheet and nested editors up to 40rem. Desktop keeps its popover. Try **Start here → Phone settings**. Typecheck, the static build, five focused Playwright journeys and [Chromium checks](docs/evidence/storybook.md#phone-settings) passed.

**Sort rule end spacing — verified locally:** Added 12px after the remove button. The static build passed. Chromium measured equal insets from the field text and remove button to the outer edges at 320px, 390px and 1366px in English and Arabic.

**Filter and sort rule spacing — verified locally:** The static build passed. Chromium confirmed matching field typography and borders, 28px buttons in 34px desktop rows at 1366px, and 40px fills in 44px tap targets at 390px and 320px. Single-line phone rows measured 50px. The narrow filter rule wrapped without overflow, and taps at the edges of the sort buttons worked.

**Filter control corners — verified locally:** The static Storybook build passed. Chromium at 390px and 1366px confirmed a 12px radius on Clear, the rule value and the selector in both Match all and Match any states.

**Sort rule removal — verified locally:** Both Sort views offer per-rule removal only. Typecheck and the static build passed. Chromium at 390px and 1366px confirmed that removing one rule preserved the other and that the field picker was available after the last removal.

**Sort footer — verified locally:** The mobile Sort sheet shows **Done** and switches to **Sorting…** during a pending server sort. Typecheck, the static build, both phone journeys and a simulated server check passed. Filters retain the count.

**Mobile sorting — verified locally:** Sort shares the filter sheet and nested editor layout up to 40rem. Desktop keeps its popover. Try **Start here → Phone sorting**. Typecheck, the static build, four focused Playwright journeys and [Chromium checks](docs/evidence/storybook.md#phone-sorting) passed.

**Shared toolbar progress — verified locally:** Filters and Sort share one leading progress slot. Chromium measured an 8px gap and unchanged button positions before, during and after a server sort at 1440px LTR and 390px LTR and RTL. Typecheck, the static build and the server and phone Playwright journeys passed.

**Mobile filter spacing — verified locally:** Improved vertical spacing and tap targets in the main and nested sheets. The static build and phone Playwright journey passed. [Chromium checks](docs/evidence/storybook.md#phone-filters) covered short screens, long pickers and Arabic layout.

**Filter rule wrapping — verified locally:** Long values shrink before wrapping with the options button. Typecheck, the static Playground build and the phone journey passed. In Chromium, **Effort greater than 10000000000000** fit at 390px, truncated at 320px and wrapped with the menu at 290px. At 1366px, short, long and operand-free rules stayed on one line.

**Mobile result count — verified locally:** The main rules sheet shows a full-width results action below **+ Filter**. It uses the existing page total and recovery state. Try **Start here → Phone server results**. [Chromium checks](docs/evidence/storybook.md#phone-filters) covered client counts, server progress, failure and dismissal.

**Small-screen filters — verified locally:** Up to 40rem, the styled [filter builder](docs/behavior.md#builder-visibility) opens **Filter by** directly for the first rule, then uses HeroUI nested sheets for additional rules and edits. The desktop bar and headless API remain in place. Try **Start here → Phone filters**. Typecheck, the static Playground build and [focused Chromium checks](docs/evidence/storybook.md#phone-filters) passed. No public deployment.

**Layout picker refinement — verified locally:** The [layout cards](docs/design.md) are 64 px tall. Settings counts the two table switches. Typecheck, static Storybook build and the focused Playwright selection journey passed. Chromium confirmed counts 0 → 1 → 2, Gallery 0 and restoration in Table, keyboard toggling, 320 px RTL and the table-only menu.

**[Gallery (#26)](https://github.com/mohamedtsx/tableweave-react/issues/26) — verified locally:** Apps can supply [record cards](docs/usage.md#show-records-as-cards) and users can override the responsive layout in Settings. Gallery frames only the toolbar and aligns cards with the borderless pager. Typecheck, package lint, static Storybook build and [focused Chromium checks](docs/evidence/storybook.md#gallery-and-layout-selection) passed. Visual review remains open. No #25 redesign, external edits or publication.

**[Single-operator shortcut (#24)](https://github.com/mohamedtsx/tableweave-react/issues/24) — verified locally:** Reproduced the one-item menu on `9569db7`. In a controlled Chromium fixture at 1280 and 390 px, the [styled rule editor](docs/behavior.md#presets-and-filter-rules) opened **Customer is** with option search focused. Keyboard and pointer add/edit, Back, Escape with page and selection preserved, fixed operator text, and explicit multi-operator and operand-free choices passed. Typecheck and package lint passed.

**Pulse preview interaction — verified locally:** The preview identifies the hold and resumes normal requests after an accepted query change. **Resume results** ends the preview without reloading the current page. In-app Chromium checks and three focused Playwright journeys passed.

**Data-cell pulse preview — verified locally:** Pulse fades only content inside data cells. **Watch the pulse** holds a tab refresh with its spinner after the last preset. Typecheck, the static build, four focused Playwright checks, and [direct opacity and spinner checks](docs/evidence/storybook.md#retained-rows-and-loading-placement) passed.

**Playground pulse visibility — verified locally:** **Watch the pulse** opens the retained page already refreshing. Pulse fades from 100% to 88% and back; Dim and the reduced-motion fallback hold at 90%. Typecheck, the static Storybook build, three focused Playwright journeys, and [desktop and narrow preview checks](docs/evidence/storybook.md#retained-rows-and-loading-placement) passed. GitHub Pages still serves the earlier build.

**Retained-row opacity and Load limit follow-up — verified locally:** Dim holds rows at 97% opacity, and Pulse fades from 100% to 97% and back over two seconds. Load limit reuses the trailing preset slot when available, otherwise the pager. Typecheck, the static Playground build, two focused Playwright journeys, and [Chromium checks for all treatments and the fallback](docs/evidence/storybook.md#retained-rows-and-loading-placement) passed.

**Loading indicator placement follow-up — verified locally:** Both query icons stay visible and both rule pickers open during refresh. Tab progress appears after the last preset. Typecheck, Storybook build, and three focused Playwright checks passed, with [additional layout checks](docs/evidence/storybook.md#retained-rows-and-loading-placement) in desktop LTR and narrow RTL.

**[Retained-row treatment (#21)](https://github.com/mohamedtsx/tableweave-react/issues/21) and [loading placement (#22)](https://github.com/mohamedtsx/tableweave-react/issues/22) — verified locally:** The styled renderer and Playground implement the [recovery contract](docs/behavior.md#recovery-and-server-boundary). Typecheck, package lint, static Storybook build, and [focused Chromium checks](docs/evidence/storybook.md#retained-rows-and-loading-placement) passed. No public deploy or package release.

**[Controlled record search (#18)](https://github.com/mohamedtsx/tableweave-react/issues/18) — verified locally:** The controlled Chromium fixture reproduced the lost input before the fix. Afterward, `cairo` survived acceptance of `ca`, fired once on its original deadline and a reset canceled the next draft. Typecheck and package lint passed. The 0.1.4 preview also requires #17.

**[Initial column visibility (#15)](https://github.com/mohamedtsx/tableweave-react/issues/15) — verified locally:** With [initialColumnVisibility](docs/usage.md#start-with-some-columns-hidden), React SSR and Chromium hydration showed six of eight columns at identical header widths and positions for client rows and synthetic server pages. Omitting the option showed eight. Confirmed Settings count, first-column lock, query isolation and user choices through sorting, filtering and paging. Typecheck, package lint, Storybook build and three focused Playwright checks passed, including the new SSR regression test.

**[Builder serialization (#17)](https://github.com/mohamedtsx/tableweave-react/issues/17) — verified locally:** Typecheck, package lint and the stored-builder regression passed, including invalid IDs, malformed criteria and duplicate rules. The extracted [URL example](docs/url-filters.md) passed Chromium checks for cancellation, rejection, first-rule focus, duplication, history and reload. Check clean packed consumers before publishing the 0.1.4 preview with #18.

**[URL-controlled filters (#9)](https://github.com/mohamedtsx/tableweave-react/issues/9) — verified locally:** The [browser example](docs/url-filters.md) was extracted from Markdown and typechecked against the local build. Chromium confirmed first-rule opening and focus, cancellation, rejection, independent duplicate edits and removal, unchanged request criteria for duplicates, direct links and Back/Forward with synthetic pages.

**[Issue #4](https://github.com/mohamedtsx/tableweave-react/issues/4) — verified locally:** [Migration guide](docs/usage.md#migrate-from-details-to-rowactions) and read-only Playground drawer via `rowActions`. Typecheck, package lint and static Storybook build passed. The generated grid, drawer and styled entry matched the local 0.1.2 tarball except for declaration comments. Chromium confirmed Escape and Close focus return at 1440 px LTR and 390 px RTL, and fallback to Live table on switching to an empty dataset.

**[Server filter feedback (#6)](https://github.com/mohamedtsx/tableweave-react/issues/6) — verified locally:** In the static Playground, Chromium showed North and the spinner together at the first animation-frame check after acceptance for keyboard, mouse and emulated touch. A keyboard trace counted 160 HeroUI cell renders before the change and zero for the retained page afterward. Rejection, obsolete controls, fresh rows and range, same-ID replacement and column visibility passed. Typecheck, package lint, Storybook build and three focused Playwright journeys passed.

**Current handoff — 0.1.0 public preview:** [Tableweave on GitHub](https://github.com/mohamedtsx/tableweave-react) is the new MIT-licensed home. The [verified package](docs/evidence/0.1.0-preview.md) is intended for the [GitHub prerelease](https://github.com/mohamedtsx/tableweave-react/releases/tag/v0.1.0) and the npm `preview` tag. npm publication requires authenticated access; visual acceptance and the real-app pilot remain open for supported rollout.

**API follow-up verified:** Stable string `row.id` is the default, and server mode accepts one page snapshot. [API checks](docs/evidence/slice-5-server-preview.md#api-follow-up) covered compile-time options, pending and retained pages, response validation, query transitions, and fresh packed installs.

**Public Storybook — deploy from develop after merge:** The [live playground](https://mohamedtsx.github.io/tableweave-react/) was first published from `gh-pages` ([evidence](docs/evidence/storybook.md#github-pages-publication)). The approved follow-up adds a [manual deploy from `develop`](docs/verification.md#publish-the-storybook-from-develop); the Pages source changes after the PR merges. No package release or real server integration.

**Package README — ready for review:** The [README](README.md#start-with-the-integration-skill) leads with `tableweave-integrate`: install the runtime, copy the skill, and describe a workflow in OpenCode. The live playground helps visitors choose features; the manual quickstart covers both renderers. No publication performed.

**Storybook defaults follow-up — verified:** Work tags and Work window are off by default, and the toolbar uses a primary Restore button. [Focused Chromium checks](docs/evidence/storybook.md#playground-defaults) passed. Playground only; no library or release change.

**Storybook Controls headings — verified:** All four titles are large, bold, dark navy, and in sentence case. See the [focused manager checks](docs/evidence/storybook.md#controls-headings).

**Unified Storybook playground — implemented and checked:** One [live workspace](docs/architecture.md#storybook-playground) replaces the previous examples and stories. [Static build and Chromium checks](docs/evidence/storybook.md#unified-workspace) passed; stock HeroUI contrast is still open. Server mode simulates pages in the browser. No Tableweave runtime or release change.

**Populated server example — verified:** The Playground shortcut opens server simulation with the first ten of 48 sample records, even after an empty or zero-match scenario. The mode switch and empty-state demos are unchanged. See the [focused Chromium checks](docs/evidence/storybook.md#populated-server-example). Playground only; no runtime or release change.

**Server request lifecycle — verified:** Server simulation delays fixture responses by five seconds for initial load and accepted page, search, filter, and sort changes. [Focused Chromium checks](docs/evidence/storybook.md#server-request-lifecycle) covered initial loading, retained rows and range, superseded search requests, and manual recovery. Playground only; no library or release changes.

**[Popover header alignment (#5)](https://github.com/mohamedtsx/tableweave-react/issues/5) — verified:** The shared editor header reserves space for Back. Chromium on the static Playground measured no title or Close shift through Settings → Shown columns → Back at 1440, 768, 767 and 390 px LTR and 390 px RTL. The 16 px top inset and Back/Escape focus return were preserved.

**Builder match selector outline — verified:** In Chromium, the Select trigger matched the adjacent rule’s border and radius at desktop and narrow RTL widths. Selecting Match any updated the accepted query, and Escape returned focus to the trigger.

**Paged choice button width — implemented:** **Load more** uses the stock full-width Button prop in the shared choice picker. Paging and focus logic are unchanged; no separate browser check was run.

**Consistent builder choice picker — verified:** Local and app-loaded rules share the searchable picker in the styled library. Multiple-choice options show leading checkboxes without adding a focus target; single-choice options keep a checkmark. Typecheck and focused Chromium checks passed for local search, keyboard and pointer selection, retention of hidden selections, remote paging, and narrow Arabic RTL. No public configuration, query semantics, or Playground fixture changes.

**Builder checkbox appearance — verified:** The shared rule picker uses HeroUI's secondary Checkbox visuals instead of custom styling. Typecheck and focused Chromium checks for **Labels → contains any of** confirmed checked and unchecked styles on white, keyboard and pointer selection, search retention, and Escape focus return. Narrow Arabic RTL preserved leading alignment without overflow. No changes to presets or filter semantics.

**Radio group surface variants — verified:** The Boolean filter editor now uses HeroUI's secondary variant, matching the existing Load limit group. Typecheck and a focused Chromium check confirmed secondary styling on all radio slots in both groups, selection, and Escape focus return.

**Radio option hover — verified:** The Boolean editor and Load limit share a subtle full-row hover. A focused Chromium check confirmed the highlight clears without changing selection, keyboard selection and Escape still work, and reduced motion skips the transition.

**UI worktree integration:** The old standalone pages remain removed. The single workspace shows the new date and timestamp formatters and exposes the new styled controls in the live table. See the [integration checks](docs/evidence/storybook.md#ui-worktree-integration).

**Playground preset repair — verified:** Both date calendars show their configured shortcuts and open in the fixture's month. [Chromium checks](docs/evidence/storybook.md#preset-repair) confirmed that shortcuts apply, combine, and clear independently.

**Tab preset layout — verified:** Item text stays on one line. [A 320px Chromium check](docs/evidence/storybook.md#preset-repair) confirmed local tab-list overflow and keyboard activation in LTR and RTL.

**Locale handoff:** Use **Table language** in Storybook for Arabic/RTL and English fallback. [Slice 6 evidence](docs/evidence/slice-6-locales.md) covers localized editors, retained server state, and clean packed consumers.

**Real-app pilot — not started:** A pilot needs a consumer app checkout and separate scope approval. No real-app integration or rollout has been verified. Use the [feature-local pilot checklist](docs/usage.md#pilot-on-a-local-app-checkout) and retain the existing UI as a rollback path.

**Consumer agent skill — internal preview updated:** Copy or refresh the whole `tableweave-integrate` folder using the [usage guide](docs/usage.md#agent-assisted-integration-internal-preview). The [feedback follow-up](REVIEW.md#2026-12-09--consumer-integration-feedback) adds a contextual Playground feature picker, multi-select for independent choices, explicit scope, and focused verification without new test files by default. [Evidence](docs/evidence/tableweave-integrate.md) covers two earlier pinned-package fixture integrations and a static comparison of npm `0.1.0` and `0.1.1`. No consumer checkout, package runtime, or release changes.

**Final plan template — added:** The [approval template](.agents/skills/tableweave-integrate/references/plan-template.md) ties interview choices and exclusions to a nested file tree with one-line purposes and agreed checks. The tree shows generated changes and important untouched boundaries before approval. During the pending live retry, verify that the feature picker and [closing question](.agents/skills/tableweave-integrate/references/interview.md#close-the-interview) carry choices into the plan, an opted-out feature stays out, and a revised plan needs fresh approval before any writes. No consumer app or runtime changes.

**Feature-domain tree — added:** The [skill reference](.agents/skills/tableweave-integrate/references/features.md#feature-domain-tree) inventories all 12 reviewed domains and marks styled UI, app-owned work, and version differences. The interview uses it to find candidates, not as a list of defaults. Documentation only; the live retry remains open.

**Identity cell and record sheet — skill follow-up:** The interview should distinguish plain vs. compound cells and the built-in Details drawer vs. an app-owned sheet. The pending live retry should confirm the plan captures missing-value and RTL behavior for the cell, and deep-link, cancel, and close behavior without losing table state for a route-owned sheet. Skill documentation only; no runtime or consumer app changes.

**Slice 4 follow-up:** The bulk action bar now floats outside the toolbar flow. [Desktop and narrow layout checks](docs/evidence/slice-4.md#floating-bar-follow-up) confirmed that selecting and clearing do not move the toolbar or grid, with or without presets.

**Internal table import alias — verified:** Styled imports into `src/table/` use the [repository-only alias](docs/architecture.md#source-layout). TypeScript, Vite resolution, both renderer tests, and package lint passed. Emitted JS and declarations contain no alias, and the same tarball passed type and import smoke checks in separate headless and styled consumers on Node 24.22.0 / pnpm 10.13.1. No public API or release change.

**Locale and UI import aliases — verified:** Shared locale and UI imports use the [internal aliases](docs/architecture.md#source-layout). TypeScript, Vite resolution, package lint, and the built HeroUI entry import passed. Emitted JavaScript and declarations contain no internal aliases. Public entry points are unchanged.

**Preset feature modules — verified:** A1 controls have one module per kind and use HeroUI Tabs for the `tabs` preset. Shared editors, accepted query state, and public configuration are unchanged. See [keyboard, query, and layout checks](docs/evidence/slice-3-filters.md#heroui-tabs-follow-up); visual acceptance remains open.

**Preset search clear button — verified:** The input can shrink without clipping the existing HeroUI button. Typecheck passed; Chromium confirmed the button appears with typed text and clicking it clears the input and restores rows at 1440 px LTR and 390 px LTR/RTL.

**Stock HeroUI styles — implemented; contrast open:** Removed control styling overrides and the playground theme override. The historical renderer tests reported [stock light-theme contrast failures](docs/evidence/slice-3-filters.md#stock-heroui-follow-up), still observable in the unified workspace.

**Muted table header — verified:** The header band has square corners and retains HeroUI's muted fill. Checked in Chromium at 1440 px LTR and 390 px RTL. No theme or contrast changes.

**Pagination hover — verified:** Enabled arrows and non-current pages transition to the theme's surface color on hover and back on exit. Chromium confirmed both transitions and the instant color change with reduced motion. Current-page and disabled styles remain distinct.

**Date formatting helpers — implemented, not verified:** The [headless date-only formatters](docs/usage.md#format-date-only-cells) serve preset summaries and opt-in cells in the filter playground. The Updated column uses the [timestamp formatter](docs/usage.md#format-timestamp-cells) with an explicit display timezone. Query operands are unchanged. No release or verification requested.

**Missing data cells — implemented, not verified:** Standard and custom data cells use the [nullish display fallback](docs/behavior.md#data-cell-display), keeping explicit empty strings and action cells unchanged. The playground and usage examples return formatter results directly. No release or verification requested.

**Table layout settings — verified:** The two [presentation-only toggles](docs/behavior.md#settings-and-client-pagination) are available in English and Arabic. `pnpm typecheck` and focused Chromium checks on the working tree passed: keyboard and focus return, independent toggles, connected borders, and preserved page and selection on Project Work at 1440 px LTR; actual wrapping and horizontal scrolling in the Filter playground at 390 px LTR and RTL. No dependency, API, or release changes.

**[Single-select neutral option (#8)](https://github.com/mohamedtsx/tableweave-react/issues/8) — verified locally:** Apps supply the [optional reset choice](docs/usage.md#configure-a-single-select-preset) in their own list. Typecheck, package lint, Storybook build and the Playwright selection journey passed. A Chromium fixture confirmed omission, local defaults, async ordering and search, literal `none` filtering and reset without losing a second filter.

| Slice | Status | Outcome and exit check |
| --- | --- | --- |
| 1. Setup and renderer spike | Implemented and verified for scope | Compared two renderers; the native candidate shipped in Slice 1 and the owner chose the public HeroUI Table in Slice 2 review. See [evidence and limits](docs/evidence/slice-1.md). Public API names remain provisional. |
| 2. Styled client table | Implemented and verified for behavior | Settings, known-total pagination, toolbar single and opt-in multi-sort, and app-driven client recovery. [Evidence and visual gaps](docs/evidence/slice-2-settings-pagination.md#sorting-and-client-recovery). |
| 3. Presets and full builder | Implemented and verified for behavior; visual review open | Shared Sort by / Filter by picker, contextual builder headings, all editor types, six preset kinds, and one controlled/local query. [Focused checks and visual differences](docs/evidence/slice-3-filters.md). |
| 4. Selection, details and preview | Implemented and verified for behavior; visual review open | Eligible-page selection, an A1-only bulk bar, responsive record details, and a second dataset through public configuration. [Focused checks and visual differences](docs/evidence/slice-4.md). |
| 5. Server recipe and release review | Historical recipe and packed consumers verified; release open | The [server contract](docs/server-recipe.md) covers validated builder and choice requests, filter parity, late responses, and scope loss. Before its removal, the runnable HTTP recipe and a shared tarball were verified; see [evidence and limits](docs/evidence/slice-5-server-preview.md). |
| 6. Styled English/Arabic and RTL | Implemented; focused checks passed | [Locale contract](docs/behavior.md#styled-language-and-direction) and [evidence](docs/evidence/slice-6-locales.md). Inherited locale, English fallback, Latin digits, keyboard/narrow layout and retained state verified. HeroUI drawer motion remains a known difference; no headless API or release change. |

For each active slice, link its contract and record the next action, actual evidence, and unresolved risks. Keep this file a handoff, not a diary.
