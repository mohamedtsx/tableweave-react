# Adaptive interview

Ask about outcomes rather than prop names. Select the next unresolved decision that affects what gets built. OpenCode `question` supports labeled options, custom answers, and optional multi-select; prefer the host's real tool over a simulated modal. Do not combine discovery and final approval in a single prompt.

| Topic | Ask when not already settled | What to follow up on |
| --- | --- | --- |
| Job and placement | “Who uses this table, where, and what do they need to finish?” | New UI vs replacement, existing screen, one concrete journey, any offline/fallback path. A static display may not need Tableweave. |
| Data and identity | “Does that screen already load all matching records, or one page at a time?” | Complete dataset: confirm stable key, page size if needed, and whether deep links matter. Server: inspect request and response, filters/sorts the service really supports, total, actual page/size, URL vs local owner, access scope, clamp and retention. Don't ask server-only questions for a client dataset. |
| Columns and presentation | “What must someone see first and which fields should stay visible?” | Initial order, required fields, raw accessor types, canonical labels, null/zero/false, existing money/date/status components. Confirm mobile priorities and examples if there is no pattern. Extra locked/initially hidden columns or bespoke layout may need a different path; don't assume a public prop. |
| Find and organize records | “Which interactions should be available: search, quick filters, advanced rules, sorting, column visibility, page size?” | Search: targets/match semantics, draft vs applied state. Presets: kind, choices/defaults and ownership. Builder: fields, operators, operands, All/Any default, async search/cursor, business timezone, relative dates. Sort: single vs multi, defaults, tie-breaker. Settings: combined visibility and load-limit menu; fixed-size APIs may rule it out. |
| Act on records | “Should a row open an existing route or show inline details? Which actions go on rows, the toolbar, or a selection?” | Existing action, permission and confirmation, eligible rows, retry or partial failure, and what happens to selection. If they say “all”, ask whether it means this page, IDs selected across pages, or all matching server records. |
| Recovery, accessibility and locale | “What should a user see if there are no records, a request fails, or they lose access?” | Distinguish initial loading, no matches, retry, stale read-only data, offline, scope loss. Ask about keyboard/focus, accessible labels, dark mode, RTL and narrow layout when acceptance needs them. Reuse app policies already defined. |

### Follow-up examples

- “All inventory is loaded” → confirm the unique SKU, ask which records can be selected and whether the category quick filter is enough. If category is a preset, it cannot also be a builder field. Ask how selected SKUs will be used; do not invent an action.
- “Bookings are server-paged” → if the endpoint supports only status and page, recommend keeping the existing status links and using the table's pager. If global search is requested, offer **Defer search (Recommended)** or **Scope a backend extension**. Don't search only the visible page. For fixed 20, omit Settings and do not duplicate the pager.
- “Assignee options come from a service” → confirm stable choice IDs, authorized search, cursor/abort handling, selected labels from existing app data, and picker retry. Verify whether assignee filtering is supported across the entire result set before offering it on a server table.
- “Bulk select all” → explain the page checkbox and selected IDs vs loaded rows. For “all matches”, require a separately scoped backend workflow or choose supported page/explicit-ID selection.

Before moving to the plan: every required feature has an owner and an observable example, optional ideas are decided or deferred, and the developer has chosen among any alternatives that change the files or behavior. Otherwise ask what is still blocking; don't invent a business or privacy rule.
