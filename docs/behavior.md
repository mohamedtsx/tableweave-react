# Behavior contract

## Styled language and direction

- Read the app’s HeroUI/React Aria `I18nProvider` locale (React Aria otherwise uses its browser default). Arabic language tags, including `ar-EG`, select Arabic; English and all unsupported languages select English. Translate built-in visible and accessible text, including state announcements and all built-in editors. Do not translate app-supplied labels, cells, actions, choices, or custom operators and relative-date options.
- Use Latin digits (`0–9`) in Tableweave-owned counts, ranges, ranks, numeric inputs, and date/time parts. Keep Arabic date names, phrase order, and plural grammar; use Gregorian display for the existing Gregorian date operands. Unsupported locales use English for the built-in controls. The business timezone and serialized values do not change.
- Follow the app’s `dir` in the grid and portaled UI: logical toolbar placement, Previous/Next/Back arrows, anchored popovers, and the logical-end desktop drawer (fullscreen on narrow screens). Do not patch HeroUI; document any stock motion discrepancy separately from resting placement.
- Switching languages updates copy and direction without remounting the table controller, proposing a query, or resetting page, sort, filters, or selected IDs. Verify English, Arabic and unsupported fallback in a running consumer, including numeric/date edits, keyboard focus and a retained server page.
- In Arabic, accept Arabic-Indic digit entry in number and date fields while displaying Latin digits. `٣`, `3` and a pasted Arabic-Indic three mean the same numeric operand; mixed digit entry must not silently change `3٥` to `3`. Use one unambiguous count in filter, sort, selection and results labels, including 0, 1 and 2. Keep the mixed-language Playground for ownership checks and offer a separate Arabic example with localized app copy.
- Use narrow Arabic weekday headings in the single and range calendars, retaining full accessible dates. At 320, 390 and 1440 px all seven labels must fit. In RTL, previous month points right and next month left. Keep the existing month actions, keyboard direction and LTR presentation. Compact Arabic ranges such as `2–5 نوفمبر 2026` should show both endpoints on phones; wrap the value when needed.

## Built-in buttons

Each styled `DataTable` can supply [an app button](usage.md#use-your-app-button) through `components={{ Button: AppButton }}`. Only direct HeroUI `Button` uses in that table change, including icon-only toolbar triggers, labeled actions in desktop popovers and mobile sheets, and numbered pages. Another table without an override keeps HeroUI's `Button`. Leave app actions, other primitives (including Previous and Next), their internal buttons and the headless entry alone.

Forward props, refs and both forms of children. Preserve accessible names, focus rings and return, disabled and pending states, and one action per valid pointer or keyboard press. Feedback belongs to the app. In the example, rapid pointer presses restart one 140 ms ripple without delaying activation or changing layout, tap targets, icon alignment or HeroUI's press scale. Skip numbered pages, keyboard activation and unavailable controls; use a pressed tint for reduced motion.

## Data cell display

The default data cell displays `—` when its accessor returns `null` or `undefined`. A custom `cell` callback gets the same fallback when it directly returns `null` or `undefined`; returning `""` keeps the cell intentionally blank. Zero and false are not treated as missing. Action cells, raw accessor values, and date formatter return values are unchanged.

## Accepted query and transitions

The query holds preset values keyed by preset ID, a builder join and stable rules (rule ID, field ID, operator ID, normalized operand if required), an ordered list of sort rules, and zero-based page index and size. The UI displays pages one-based. Stable IDs are data identity; formatted labels are not. Presentation state is not part of the query.

In controlled mode, a proposal does not become accepted until the app supplies it as `query`. A replacement query supplied directly by the app includes its desired page index (use zero when replacing effective criteria). Invalid filter operands are rejected; custom normalizers must be pure and idempotent on serializable values. Relative dates are resolved against the configured clock and timezone on render; the hook does not schedule a midnight refresh.

| Action | Expected result |
| --- | --- |
| Effective criteria change | Send one complete accepted query, reset to page one and clear selection by default. Preserve independently owned criteria. Equivalent criteria and unfinished drafts do not issue new data requests. |
| Sort or page size changes | Reset to page one; preserve selected IDs and filter criteria. Page navigation also preserves selection. |
| Hide a column or toggle builder visibility | Change presentation only; sort, criteria, page and selection stay intact. |
| Change rejected or edit cancelled | Keep the previous accepted query. Cancelling abandons only unfinished work. |
| Clear builder | Remove applied builder rules only. Preserve All/Any, presets, sort and page size; run the normal effective-filter reset. |
| Select all | Touch only eligible displayed-page IDs and preserve off-page IDs. Count all selected IDs; provide only loaded row objects. Clear selection is separate from builder Clear. |

## Presets and filter rules

At table container widths up to 40rem, keep the toolbar in configured order. Each tab group takes a full row. Put tools and app actions on the next row after the presets. Without presets, show the tools directly.

Search, choice and date presets share a row when each has at least 9rem available plus the gaps between fields. A select and search fit side by side in either order, with search receiving more of the extra space. Choice and date fields share space equally. When a pair no longer fits, stack the fields without horizontal scrolling. A single field fills the available width, even below 9rem. Keep the accepted value accessible when the visible summary truncates. Wider containers keep the inline toolbar. The viewport still determines whether filter, sort and settings editors open as sheets.

In the compact toolbar, group Filters, Sort and Settings at the logical start and place app actions at the end. Allow wrapping if necessary. Omit the divider when either presets or controls are absent. Resizing preserves focus, search drafts, selection and accepted state.

Derive ownership before the builder's field picker, including neutral presets and all declared search targets. Reject unknown or overlapping preset targets and validate initial and controlled rules against the same eligible fields. Preset predicates combine with AND. Record search matches across any declared search field; picker search never changes it. A cleared select or multi-select is neutral. Active choices match stable IDs: membership for scalar fields, any overlap for collection fields. Tabs can supply a neutral option and app-defined counts. Date presets apply a complete single day or inclusive range of calendar days; clearing is neutral. Async choices receive an app-provided loader with search, cursor and abort signal; only the current picker request may update its results.

Use HeroUI Tabs for `tabs` presets in the [A1 toolbar](design.md). All groups control the same mounted results panel, keeping each preset independent. Arrow keys move focus; Enter, Space, or a click proposes the focused option. Only an accepted query marks an option selected; an unset or rejected value must not imply a filter that has not been applied.

When the app accepts a choice and marks that preset pending, show the accepted label and replace its chevron with a spinner together on the next paint. Retain the displayed rows and range until the response arrives, with obsolete controls disabled. A rejected proposal keeps the accepted label and does not start loading.

The record search preset keeps its clear button visible and usable as soon as the input has text, including before the debounce commits and at narrow widths. Clearing cancels the pending search and proposes an empty value immediately.

In controlled search, accepting the last proposed term while a newer draft is waiting for its debounce preserves that draft and its timer. For example, after submitting `ca` and typing `cairo`, accepting `ca` leaves `cairo` visible and proposes it once at the original deadline. A different external search value (including a reset) cancels the pending draft and replaces the input. The parent still owns the applied search.

The Playground knows when it rejects a proposal. If clearing `unmatched-work-item` is rejected, keep the active term apparent without opening the inspector. Do not infer rejection from a slow parent or reset unrelated table state.

Single-select presets show only app-supplied choices, in the supplied order. An optional choice with `id: null` resets that preset and is checked when unfiltered. Its label, localization, search and paging follow the same rules as other choices. Nonempty string IDs, including `"none"` and `"all"`, always filter. A `defaultValue` seeds an uncontrolled table once; clearing never reapplies it. Controlled queries own their starting values. The neutral trigger shows the preset name.

Both choice menus check the accepted choice or choices. Only multi-select has a **Clear selection** footer, disabled when neutral. It clears even choices hidden by search. After an accepted reset the menu dismisses and focus returns to the trigger. Rejection keeps the menu open and preserves the accepted choices and row selection.

For presets and builder rules, a matching `ChoiceSource.items` label takes precedence over a remembered picker label, including when the app supplies “Unavailable”. Reflect replacements in summaries and retained selections without restarting a stable loader. Remember remote selections across searches and pages only within the same field and loader. Changing the loader discards its remembered names. On access loss the app must still clear scoped state.

Date and date-range presets show their configured shortcuts in the calendar popover. Show only shortcuts with a valid operand of the right kind and within the preset's bounds. When no value is active, the first valid shortcut supplies the initial calendar month without applying a filter. A shortcut proposes the same value as choosing that day or range in the calendar, leaving other preset values untouched.

Use a flat All/Any group; zero rules is neutral in either mode. Each builder rule is independently addressable even when another uses the same field. Separate the field, operator and value controls from the **⋯ Rule options** menu. **Duplicate** assigns a fresh rule ID; **Negate** uses a configured inverse and retains only compatible operands; omit Negate without an eligible inverse. **Remove** targets one rule.

In controlled mode, return each accepted rule with its proposed `id`. On desktop the first rule opens the bar and restores trigger focus when that ID appears in the accepted query. Cancellation or rejection leaves the bar closed. Matching by position, count or criteria cannot distinguish duplicates or unrelated navigation. See [URL-controlled filters](url-filters.md).

The optional headless `serializeBuilder` and `deserializeBuilder` helpers preserve join, rule order, exact IDs, duplicate clauses and JSON operands. Stored criteria omit identity; an ordered `ids` array travels with them. Restoration rejects malformed data, missing, blank or repeated IDs and mismatched lengths. An optional `validateRule` predicate checks each criterion against the app's schema. The app owns size limits, migration of legacy links, navigation, request normalization and cache keys.

Use the [reviewed operator inventory](https://app.notion.com/p/42e61b5e6264807586efe63d8282831e) for exact supported operators, not as a requirement to import legacy APIs. Cover text contains/equality/prefix/suffix and inverses; numeric comparisons and inclusive ranges; scalar and collection membership; Boolean; calendar and relative dates; explicit empty checks; and developer-defined operators. Check type and operand cardinality without coercing invalid inputs. Missing and type-specific empty row values do not match ordinary positive or negative comparisons; explicit empty operators handle absence. Zero and false are present. Date-only values remain distinct from instants; whole-day ranges use half-open bounds in the explicit timezone, including DST. Relative dates use an explicit clock and timezone.

Typed values and complete ranges commit with Apply or Enter; complete choice, Boolean, relative and no-input interactions apply immediately where the reviewed editor does so. Invalid or half-entered edits leave accepted results intact. Removing the final membership value removes the rule. App-supplied option search and paging preserve committed IDs and labels across reloads and failures; discard obsolete responses and keep option-level errors and Retry inside the picker.

In the [value editors](design.md), reopening and applying `Effort < 2.0001` must preserve the threshold and all 16 Playground matches, including after blur. Preserve decimal precision at both ends of a numeric range. Editing November 1–4 to start on November 2 and clearing the end day must disable Apply and block Enter, retaining 12 matches until the range is complete. Restoring the end day to 4 and applying returns 9 matches.

When an accepted removal deletes the focused rule in the [builder](design.md), restore focus to a neighboring rule's options or the add button if none remain. Keep focus in the open sheet on phones. A rejected proposal or late response must not take focus away from a different control.

Single- and multiple-choice rules use the same searchable value picker for local and app-loaded options. Local choices appear immediately and are filtered in the picker without fetching or paging. Multiple-choice keyboard and pointer changes apply the entire selection from the visible option list in one proposal. Options hidden by the current search remain selected until explicitly removed. Escape from the list dismisses the picker without clearing accepted choices. The operator list supports keyboard typeahead without adding a second text input.

In rule and preset pickers, **Load more** keeps existing options and checkmarks visible while the button shows progress. With three choices visible, the next three append below them without an empty frame. A failed page keeps the earlier choices available through Retry. A new search or a different loader must not show or append the previous results.

The field picker is independent of column visibility. In **Filter by**, all eligible fields are listed beneath the HeroUI SearchField; typing narrows that list without opening another popup. Distinguish no matching fields from no eligible fields. Picking a field and an operator has no effect until a valid operand is accepted; operand-free operators commit immediately. In Project Work, applying criteria on a later page returns to page one and clears selection; cancelling keeps the page, rows, and selection. A committed zero-match rule shows no matching records, distinct from an empty dataset.

When adding a rule or changing its field by keyboard or pointer, skip the [operator menu](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=8-71) only if the field has exactly one operator and it takes a value. For example, **Customer** opens the [value editor](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=8-75) titled **Customer is** with focus in option search. **Back** returns to the field list. Keep the menu for multiple operators and require explicit selection of a lone operand-free operator. In an applied rule, show a fixed operator as plain text. Keep the field and any value editable.

## Builder visibility

At viewport widths up to 40rem (the narrow drawer breakpoint), the styled **Filters** trigger toggles a bottom sheet. Start closed even with applied rules. Never expand a bar above the grid. With no rules, open **Filter by** directly. Dismissing an unfinished first rule leaves the builder closed. Show the rules view only after acceptance, or immediately when reopening with applied rules. Keep the applied count in the trigger's accessible name when closed.

Keep the active sheet within the visible screen as the keyboard opens and closes. On Android Chrome, **Effort → greater than** must expose the number and Apply together; **Assignee → is any of** must expose search and its choices. Use HeroUI's keyboard spacing once in standalone views. For same-origin frames such as Storybook, account for the visible part of the frame when the keyboard covers it. Loading another page of choices in a nested editor must expand the sheet into available space without a corrective swipe. Scroll longer lists within the sheet.

With the keyboard open, scrolling **Filter by** to the end must fully expose **Work window** and **Code** in the Playground. After **Load more**, refocusing Assignee search must keep the sixth choice fully visible when it fits and reachable by scrolling on shorter screens. Pinch zoom alone must not add keyboard spacing in a frame.

The rules view shows Match all/any, the accepted rules, **+ Filter** and, when populated, **Clear**. **+ Filter** and field, operator or value edits open a nested sheet using the same steps, commit rules and validation as desktop. Dismissing the child discards only unfinished edits and returns to the parent. Closing the parent restores focus to Filters. Clear and last removal leave the empty sheet open; closing and reopening starts at **Filter by** again. Resizing across the breakpoint dismisses transient editors without changing the accepted query or automatically opening a sheet.

In the main sheet footer, stack full-width **+ Filter** above the primary **Show 24 results** action. Use the current filtered total across all pages, including zero. Pressing it closes the sheet and returns focus without submitting filters again. During loading or refresh, disable the action and replace the count with **Loading results…**. Never present a retained total as fresh. On failure, show **Results unavailable** until recovery; keep Close and the rule controls available.

On wider screens:

| State or action | Expected result |
| --- | --- |
| Mount with applied builder rules | Open the builder band. Presets alone do not open it. |
| Filters clicked while closed and empty | Open the eligible-field picker directly. Reveal the band only after the first valid rule is accepted. Dismissal or rejection leaves it closed. |
| Filters clicked while closed with applied rules | Reopen the band without a query change or an automatic field picker. |
| Filters clicked while open | Close the band and abandon unfinished drafts only. Keep Filters active if applied rules remain; expose activity separately from visibility and not by color alone. |
| + Filter clicked | Open the picker without closing the band. |
| Clear or last rule removed | Leave the band open with Match all/any and + Filter. Hide Clear while empty. |

## Sorting

The toolbar opens a configured-field picker followed by direction selection. Reopening shows applied rules. In default single mode, choosing a different field replaces the existing rule. In opt-in multi-sort mode, + Add sort appends a previously unused field; only one rule per field. Keep priority when editing a direction; to change priority, remove and re-add a field at the end. Both views offer removal per rule only, preserving the order of the remaining fields. Both modes use the same ordered query list and TanStack client pipeline.

Headers are display-only. Show direction and secondary ranks in multi-sort (first rank is implicit). Use `aria-sort` only on the visible primary header; expose the complete order accessibly in the toolbar, including sorts on hidden columns. Do not add drag, priority buttons, or priority badges on sort-menu rows.

Only explicitly sortable columns appear, independently of visibility. A field choice, picker search, or dismissal without a direction does not change applied rules or the page. Applying a changed direction or list resets the page and preserves selection; choosing the same direction is a no-op. In the applied panel, **Change field** in single mode replaces the current field only after a direction is chosen. Escape or Close on the outer editor returns to the Sort trigger; within a populated SearchField, the first Escape clears its search. Back returns to the previous step without discarding applied rules.

At viewport widths up to 40rem, **Sort** opens **Sort by** directly when empty. The first accepted direction shows **Sort rules** in the same sheet. Reopening with applied rules goes straight there. **+ Add sort**, **Change field** and direction edits use a nested sheet. Dismissing it restores the parent and its opener without changing the order. Removing the last rule leaves the main sheet open; closing and reopening starts at **Sort by**. Crossing the breakpoint closes transient editors and preserves accepted sorting. Wider screens keep the popover and return to the field picker on last removal.

Sort changes apply immediately. **Done** closes the rules sheet without resubmitting the query or displaying a result count. During a pending server sort, the button is disabled and reads **Sorting…**. Close stays available. When the request ends, **Done** is available again.

## Settings and client pagination

Apps may supply sparse `preferences` and `onPreferencesChange` to `useTableweave`. Column overrides apply only to available optional columns. Ignore invalid settings. Layout overrides are independent for desktop and mobile frame widths. Omitted values inherit current defaults. Only an explicit Settings change emits preferences. Neither resize nor an incoming controlled query writes settings. The accepted query remains authoritative for pagination; apply a remembered load limit when constructing that query. Settings ends with Layout. Change each setting independently, preserving sort, filters, selection and other tables. Apps own storage, authorization and recovery.

`initialColumnVisibility` sets starting visibility by column ID once per table mount in both data modes. Only `false` hides a column. The first data column stays visible. With matching options, server HTML and the first hydrated render include the same headers and cells. Settings reflects that initial state and lets users reveal hidden columns. Renders, sorting, filtering and paging preserve their choices. Visibility stays outside the query; the app owns persistence across mounts.

Settings opens at the menu. **Shown columns** shows the number of visible data columns, including required columns but not selection controls. **Load limit** shows the current page size and is disabled on unpaginated tables. **Layout** is available whenever Settings is shown.

At viewport widths up to 40rem, Settings opens a bottom sheet. Each available entry opens a titled nested sheet. **Done**, Close, Escape or swipe dismisses one level and restores focus to its opener. Accepted changes stay applied. The menu reflects the new values on return. Crossing the breakpoint closes transient editors and preserves the current settings.

On wider screens, choosing an entry replaces the menu with its titled editor in the same anchored popover and moves focus to **Back to Settings**. Back restores the menu and focuses the entry that opened the editor. Close or Escape dismisses the popover and returns focus to the toolbar trigger. Reopening starts at the Settings menu.

Shown columns uses a checkbox group with visible columns checked and required columns checked and disabled. Changes apply immediately without changing the page or selection. Load limit uses a radio group for 10, 25, 50, and 100, with a trailing check on the selected option. A different size applies immediately and returns to page one while preserving selection. The editors stay open for further changes and have no Apply button.

Table layout has two independent switches, both off by default. **Layout** in Settings shows how many switches are active (0, 1 or 2). The Table/Gallery choice does not count. **Keep cell text on one line** prevents automatic wrapping in data cells without truncating their text; use the table's horizontal scroll on narrow screens. **Show vertical lines** draws continuous separators between adjacent visible columns across the header and rows, including selection and action columns when present. Both apply immediately, stay set when Settings closes, and reset when the table remounts. Neither changes the query, page, or selection.

Use TanStack's client pagination over the complete row model. The footer shows a one-based range of the displayed rows and the known total. An empty table shows `0 results`, never a negative or inverted range. Previous and Next disable at the bounds; numbered pages show the current page, and gaps are not interactive. The selection checkbox acts on the displayed page only, preserving off-page selections. See the [editor shell](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=8-75) and [pagination](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=110-6957).

### Gallery

- Use the saved desktop layout for server HTML and the first client render (Table for Auto). When both widths resolve to Gallery, show the cards immediately. When layouts differ, keep the wrong results and pager out of view before the first measurement on narrow frames. Preserve the server fallback with scripting disabled. Never render duplicate results or send a preference change during hydration.

- Without `DataTable.gallery`, keep Table and its existing menu at every width. With a card renderer, use Gallery below 640 CSS px of table frame width and Table at or above it. Apps can change the breakpoint and the 280 px minimum column width. Fit one card across at 320 and 390 px with the defaults, allowing it to shrink below the minimum. Wider galleries fit multiple columns in page order.
- If switching to shorter cards removes a scrollbar, the newly available space alone must not switch back to Table. For example, in a 646px panel where the grid has only 631px available, keep Gallery stable until the grid would fit. Without a width change caused by switching, resizing from 639 to 640px still restores Table.
- With Settings enabled, show **Table**, **Gallery**, then **Auto** (selected by default) in Layout. Auto removes the override at the current width. An explicit controlled choice applies to the current side of the breakpoint. Uncontrolled manual choices follow resizing until Auto or remount. In Gallery hide **Shown columns** and both table switches and show a Layout count of 0. Restore the saved switches and count in Table. Keep Load limit in both.
- When `maxCardWidth` is omitted, fill the Gallery if only one column fits. With a 16 px gap, default cards fill 538 and 575 px, switch to two 280 px columns at 576 px and fill the width again when the Gallery narrows. With `minCardWidth: 300`, one column fills 615 px and two fit at 616 px.
- When multiple columns fit, keep the default 420 px cap. At 864 px with Gallery selected, a single result or a lone card in the final row stays in the first column at 420 px. An explicit `maxCardWidth` always applies: `420` keeps cards at 420 px in a 538 px Gallery, aligned to the logical start in LTR and RTL. The cap still limits the preferred minimum.
- Render only the active results. Keep search, filters, sort, page, selection, pending requests and shared recovery intact across switches. A resize or layout choice alone never proposes a query or requests records. If resizing removes focused results, move focus to the table region.
- When a phone user changes pages from the Gallery pager, bring the first card of the newly displayed page into view. Wait for the app to accept the page and display fresh rows. If loading fails, keep the current position and reveal the first card when that same page succeeds on retry (TW-011 on page 2 at the default limit). Do not move the page on a rejected proposal, same-page refresh, initial render, layout switch or unrelated query change. Preserve keyboard navigation and desktop table behavior.
- After pointer paging reveals the new Gallery page, do not leave focus on a hidden pager. Space must not advance again and Tab should reach the new cards. Keep keyboard-only paging at the pager and respect intervening focus changes during a request.
- Gallery is a named list of app-designed cards. Supply the existing actions and an independent selection checkbox for each row. The page checkbox above the list follows the [selection rules](#row-selection). Card backgrounds have no implicit action. Withhold actions and disable selection on obsolete rows. The app owns card emphasis during refresh; `refreshEffect` targets table data cells.
- In the Playground verify wrapping names, readable statuses, keyboard and touch actions without sideways scrolling, English and Arabic layouts, and selection across pages. Check narrow containers inside wide windows as well as phones.

## Row selection

Rows with a required string `id` use it by default. Other row shapes require `getRowId`; callers may also override the default. IDs must be nonblank, unique in the dataset and stable across row replacement, sorting and paging. A missing or invalid resolved ID is an error, never a fallback to an array index.

Selection is opt-in: `selectable: true` allows every row; a `selectable` predicate permits only the records for which it returns true. Ineligible checkboxes are disabled for pointer and keyboard selection, without suppressing the rest of the row. The header checkbox is disabled when the displayed page has no eligible rows. Its checked and mixed states describe eligible rows on that page only; selecting or deselecting the page leaves off-page IDs untouched. Retained obsolete results remain read-only even when the predicate would allow selection.

Float the numeric count of selected IDs (including off-page IDs), **Actions** and a close icon over the logical start of the toolbar. Keep the localized selection status available to screen readers. The bar may extend beyond the first preset without moving the surrounding controls, builder or results. Keep overlapped presets mounted and inert while covered; leave other presets and tools usable. With no presets, use the logical start of the toolbar and wrap the tools below the selection bar if needed.

Selection announcements must agree with the total across pages. After selecting seven eligible rows on page one and toggling TW-011 on and off on page two, expose totals of eight then seven. Never announce an empty selection while off-page IDs remain. Keep page-level checkbox states and keyboard selection usable.

**Actions** opens a sheet on all screen sizes. Stack app controls vertically. Dismissing the sheet returns focus to Actions and preserves selection. The bar's close icon clears selection and restores the first preset or focuses the table frame. Omit Actions when no app controls are supplied or results are obsolete. App controls receive all selected IDs, only the selected rows still loaded, a refresh flag and the clear callback. Never expose retained records to action renderers during blocking recovery.

In the Playground, show **Review selected** feedback near the action. Its counts must reflect current selection and loaded rows while visible. Clear the feedback when selection clears, including after an accepted filter change. Keep the independent Restore confirmation separate.

## Record details

`rowActions` supplies the stable `id`, current `row` and `busy` flag. Apps own the trigger, drawer, dialog or route, including loading, failures, mutations and dismissal. Opening or closing a view must not implicitly change selection or query state.

In the Playground, **Open** shows the latest displayed object for that ID in a read-only [responsive drawer](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=209-2595). Disable Open during refresh. Dismiss and discard the ID if the record disappears, recovery blocks the table or results become obsolete. Escape and Close restore focus to the enabled opener, otherwise to the **Live table** region. The drawer sits at logical end on desktop and fills narrow screens.

The deprecated `details` prop still renders its independent Details button and responsive drawer. Other row actions and checkboxes never open it. It retains the same record invalidation and focus behavior, falling back to the table frame.

## Recovery and server boundary

Distinguish initial loading, retained rows during refresh, refresh failure, fresh empty, and no matching results. The pager describes the displayed rows, not a pending request; show totals only when known. Never accept an obsolete response as current. Retain old rows only per app policy, block new selection on obsolete-query rows, and clear private rows and scoped selection, details, and options on scope loss.

The styled renderer takes optional app-owned `TableRecovery`. Initial loading shows a centered spinner and label in the visible body; blocking errors show a body message and optional Retry. Neither shows rows or a pager, even when rows are still in memory. A successful empty dataset shows a separate empty message from a successful query with no matches. Empty-state actions and Retry are supplied by the app; the table does not choose a global reset or display raw errors.

| `refreshing.pending` | Spinner placement while retaining a snapshot |
| --- | --- |
| `{ presetId }` | Replace the matching search icon, select or multi-select chevron, or date or date-range calendar icon. Keep editable text, Clear search and accepted labels available. Restore the icon when the request ends or changes target. For tabs or a preset covered by the floating selection bar, use the shared fallback. |
| `"filter"` | Inside the disabled results button in the mobile rules sheet, otherwise in the shared toolbar slot. The icon and rule controls stay available. |
| `"sort"` | Inside the disabled **Sorting…** button in the mobile sort rules sheet, otherwise in the shared toolbar slot. The icon, sort direction, and sort editor stay available. |
| `"query"` | In the same toolbar slot for callers that do not distinguish filtering from sorting. |
| `"page"` | In Table and Gallery, move primary styling to the accepted destination and replace its number with a spinner. If there is no distinct destination in the displayed pagination, keep the spinner beside the pager. |
| `"page-size"` | In the mobile Load limit or Settings sheet, show a disabled **Loading…** action in place of **Done**. Close remains available. Outside the sheet use the shared toolbar slot. |
| Omitted or target unavailable | Use the same toolbar slot. Without toolbar buttons use the pager, or inline feedback above the results if there is no pager. |

During [page navigation](https://github.com/mohamedtsx/tableweave-react/issues/37), keep button sizes, positions, focus and accessible page names stable. Announce the loading destination once. Previous and Next use the same feedback: Next from page 3 of 10 puts the page 4 button with its spinner in the ellipsis slot. Remaining gaps stay noninteractive. Other refreshes using the pager keep their spinner beside it.

At a 390 px viewport, keep both arrows fully visible on page 5 of 10 in LTR and RTL. Use a separate line for the rail and tighten the gaps on long pagers without shrinking buttons. Keep horizontal scrolling available where the rail still cannot fit.

Keep `aria-current="page"`, rows or cards, range and total on the displayed page until success. Going from page 2 to 3 keeps **11–20 of 50**, then shows **21–30 of 50** with the number 3 restored. Failure restores the displayed page's highlight; an app retry shows progress on the destination again.

Keep one shared inline progress slot beside the tool buttons. Leave it empty while a field shows its own spinner. Do not add floating feedback or another slot after the presets. Preserve button positions and the 0.5rem gap between them as requests start and stop.

Retained refreshes show one spinner. The table status announcement distinguishes refreshing the current query from displaying previous results, without adding a visible label for previous results. Progress uses reserved slots, with one table announcement for each recovery transition. Same-query selection remains usable. Obsolete rows cannot change selection or expose record actions; the obsolete pager remains in place and cannot issue changes. A retained failure stops progress, restores row emphasis, and keeps a failure message with any supplied Retry visible above the rows while scrolling through the table. Fresh results clear progress; rejected proposals and fresh cache hits that never enter `refreshing` do not show it.

`DataTable.refreshEffect` controls the opacity of content inside retained data cells during `refreshing`. `"dim"` (default) holds the content at 90% opacity, `"pulse"` fades it from full opacity to 70% and back over a repeating two-second cycle, and `"none"` leaves it unchanged. Cell backgrounds, dividers, selection and row-action columns, headers, toolbar controls, and the pager stay at full opacity. The effect does not change interaction, scroll, focus, or layout. Data content returns to full opacity in about 150 ms. Under reduced motion the pulse uses the static dim treatment and the return is immediate. The effect never substitutes for visible progress and status.

The server recipe validates accepted intent against app allowlists and authorization, preserves sort order in the request identity, and applies filtering and ordered sorting before pagination. Use a deterministic server tie-breaker. Return authoritative totals or next-page facts and recover from page shrink with bounded correction. Tableweave renders the supplied page; it does not fetch or apply the query to that page locally.

Server mode supports known totals. Pass controlled `query`, its `onQueryChange` handler, and `server: { page }`. The snapshot contains `rows`, `rowCount`, and the displayed `pagination`; `page: undefined` means no displayed snapshot, so don't show a total or pager. Omit top-level `rows`, `initialPageSize`, and `initialBuilder`. The query drives toolbar intent; the snapshot drives the grid and footer. When the app retains a page from an older request, mark recovery obsolete: show that snapshot's range and total, but disable its pager and record controls. A valid empty page is distinct from no snapshot. The [server recipe](server-recipe.md) describes the app side.
