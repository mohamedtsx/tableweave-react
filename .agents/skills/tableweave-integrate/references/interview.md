# Adaptive interview

Ask about outcomes rather than prop names. Select the next unresolved decision that affects what gets built. In OpenCode `question`, set `multiple: true` when several answers can be true; for example, offer Name, Status, and Created date as independent column choices. Offer only fields the data contract exposes and the intended users are authorized to see. Ask separately which field comes first if it matters; selection order is not column order. If the developer wants extra columns available but hidden on first load, check the installed API and explain the difference between omitting a column and hiding it. Do not combine discovery and final approval in a single prompt.

| Topic | Ask when not already settled | What to follow up on |
| --- | --- | --- |
| Job and placement | “Who uses this table, where, and what do they need to finish?” | New UI vs replacement, existing screen, one concrete journey, any offline/fallback path. A static display may not need Tableweave. |
| Data and identity | “Does that screen already load all matching records, or one page at a time?” | Complete dataset: confirm stable key, page size if needed, and whether deep links matter. Server: inspect request and response, filters/sorts the service really supports, total, actual page/size, URL vs local owner, access scope, clamp and retention. Don't ask server-only questions for a client dataset. |
| Columns and presentation | “Which fields should users see when the table opens? Select all that apply.” | If the installed version supports initial visibility and Settings is available, ask “Which other fields should users be able to reveal in Settings?” Confirm initial order, required fields, raw accessor types, canonical labels, null/zero/false, existing money/date/status components and mobile priorities. Extra locked columns or bespoke layout may need a different path. |
| Recovery, accessibility and locale | “What should a user see if there are no records, a request fails, or they lose access?” | Distinguish initial loading, no matches, retry, stale read-only data, offline, scope loss. Ask about keyboard/focus, accessible labels, dark mode, RTL and narrow layout when acceptance needs them. Reuse app policies already defined. |

## Make optional features visible

Start with the bundled [feature-domain tree](features.md#feature-domain-tree) to find candidates, then use the examples below to turn them into app-specific choices. Verify candidates against the installed package and match each one to an actual field, existing app operation, or user task. A field's presence alone doesn't make it useful or safe to search, filter, sort, or expose. For server results, inspect the actual operations, allowed fields, and supported combinations across the full authorized dataset. Playground simulations aren't proof of what this app or installed release can do. No Storybook or Notion access is needed to use the bundled tree.

| What users want to do | Playground options to consider | Evidence and follow-up for this app |
| --- | --- | --- |
| Find a known record | **Search by name or reference** | Name the actual approved fields. Confirm what counts as a match and whether search is dataset-wide. Searching inside a choice picker is different. |
| Narrow a list quickly | **Status tabs**, **single-choice dropdown**, **multi-choice dropdown**, **single day**, **date range** (with useful shortcuts if supported) | Match each control to a real field: tabs for a few common views, a dropdown for longer lists, multi-choice only when several values can apply, date controls for recurring calendar tasks. Offer only supported semantics and combinations. If two controls target the same field, offer them as alternatives, not independent checkboxes. |
| Combine less-common criteria | **Filter builder** with Match all/any; examples include number ranges, tag membership, relative dates, and a searchable assignee picker | Give one or two examples using eligible fields. Confirm supported operators and date/timezone rules. Use static choices for a short list or an authorized, searchable and optionally paged choice source for a directory. Offer a custom operator only for a real domain rule with matching server semantics if server-paged. Preset-owned fields aren't also builder fields. |
| Organize a long list | **Paging with a results count**, **sort by one field**, or **multi-sort** | Know whether the dataset is complete or the app provides known totals and actual page/size. For multi-sort, verify the app supports ordered priorities when server-paged. Ask for fields and default order only when needed. |
| Make a dense table easier to read | **Settings** for shown columns and load limit; **Layout** for single-line cells and vertical lines; **custom cells** such as a status badge, localized date/currency, or compound identity cell | Explain the Settings bundle and version gates, including fixed-size endpoints. Use existing app formatters or primitives for custom cells. If optional columns start hidden, distinguish app-configured starting visibility from omitting data and from authorization. |
| Remember a preferred view | **Settings for this visit** or **saved settings for this account and table** | Check [controlled Settings support](features.md#version-specific-capabilities) and the app's storage and permissions. Explain [what Reset clears](#remembering-settings). |
| Scan records on phones or in a narrow panel | **Keep Table** or **switch to Gallery cards** | Check installed support first. Choose one presentation strategy, then agree on the [content users need at a glance](#narrow-layouts). |
| Inspect or act on records | **App-owned drawer or dialog**, **existing record page**; **row action**, **toolbar action**, **eligible-row selection**, **bulk action on selected IDs** | Confirm what data the view can show and name each real app action. If selection is useful, confirm eligibility and distinguish the displayed-page checkbox, selected IDs across pages, and unsupported select-all-matches. Don't invent a mutation or assume the playground's buttons are built in. |
| Handle data changes and language | **Loading, no matches, Retry, retained refresh**, and **Arabic/RTL** when relevant | Confirm how the app distinguishes these states and what it already handles. Recommend a safe recovery for the feature, not simulator buttons. Scope loss always clears private data; app locale, direction and access are not optional extras. |

Ask **“Which of these would help your users?”** with a short, ranked list using the app's field names. For a new table, include relevant table controls even if the developer started by describing columns or a drawer. For an existing table, offer only changes relevant to the task. If choices are settled, carry them and the exclusions into the plan without asking again.

- **Ready with this app:** Offer independent choices together using multi-select. Use single choice for alternatives, including two presets that would own the same field. Offer “Keep the baseline” for a stated existing or proposed baseline.
- **Needs app/backend work:** Explain what's missing. Ask whether to scope that work separately or defer it.
- **Unavailable in this build:** Explain the constraint and any supported alternative. Resolve required gaps before planning. Never infer approval from a recommendation or dismissal.

**Example — hypothetical customer directory:** A read-only endpoint returns Name, Status, and Created date, can combine name search with an exact status filter, and returns known-total pages fixed at 20. Recommend paging and retry. Offer **Search by name**, **Active/Inactive tabs** (or one Status dropdown, not both on the same field), **Localized created dates**, and **Customer details drawer** using only those authorized fields. Explain that **Created date range** needs an API change and **Settings** isn't suitable for fixed 20-row pages. Leave out selection and mutations when no workflow uses them. In the approval plan, show which ready options were picked and which were left out.

### Remembering Settings

When Settings is in scope and the choice is open, ask **“Should this table remember changes when the person comes back?”** Explain the difference using a real example:

- With Gallery, **Auto** starts with cards in a narrow frame and Table in a wide one. A local manual choice follows resizing until Auto, Reset or remount. With controlled preferences, someone can choose Table in a narrow panel and keep Auto in wide panels. Auto clears only the current width's override.
- **Reset to defaults** restores both widths, starting columns, text wrapping, vertical lines and the default load limit for this table. It returns to page one only if the size changes. A link specifying a valid size takes priority over the remembered size.

Confirm the default size, account scope and what happens if saving fails. Explain any missing storage or authorization work before offering persistence as ready. Keep fixed-size endpoints outside the combined Settings menu.

### Narrow layouts

Use these prompts only for unresolved choices. A phone layout request can mean compact controls, different record content, or both.

1. **“When space is tight, do people compare values across rows or act on one record at a time?”** Recommend Table for column comparison. For scanning individual records, offer Gallery if the installed styled entry supports it. Explain that it can also appear in a narrow desktop panel. Without Gallery, propose a compact identity cell and prioritized columns if suitable. If cards are essential, flag the package gap and pause.
2. **“What must be visible without opening a record?”** Name a concrete first line (for example, name and status), offer authorized supporting fields as a multi-select, and confirm the primary action. Keep the desktop columns separate. Reuse an existing app card when it fits. Ask about missing values or long labels only where they change the design.
3. **“Which filters should stay within reach?”** For example, offer Status dropdown followed by Name search for a compact pair, or full-width Status tabs for a few frequent views. Put less frequent eligible criteria in Filters. Confirm preset order when it matters. Explain built-in sheets and active counts when supported; avoid asking the developer to choose framework breakpoints.

For example, a directory with fixed 20-row server pages can use automatic Gallery when supported, even with Settings omitted. Keep the existing **Open** action, show name and status on each card, and keep the same page when resizing. If the app lacks permission to show a field, exclude it from both layouts.

### Identity cells and record sheets

- **“Should this be a plain name column or one identity cell with an avatar, name, and secondary line?”** Use the app's actual, authorized fields; a phone number is one possible secondary line. If the compound cell is chosen, confirm the avatar fallback, what happens when the secondary value is missing, formatting and direction in RTL, and which raw fields drive search or sort. Don't assume the rendered text is searchable.
- **“Should the row action open an app-owned drawer or dialog, reuse your record sheet, or go to an existing page?”** Confirm whether the loaded row is enough or the view needs a loader, deep link or route-controlled mode. For each requested action, confirm the real operation, its permission, and what happens on success, error, or cancel. Confirm what closing preserves in the table. If the app lacks a required sheet, loader, or mutation, scope that work separately rather than offering it as ready.

Ask only the applicable unresolved follow-ups. Carry the choices into the plan using the [integration patterns](integration.md#custom-cells-and-record-sheets).

### Follow-up examples

- “All inventory is loaded” → confirm the unique SKU, ask which records can be selected and whether the category quick filter is enough. If category is a preset, it cannot also be a builder field. Ask how selected SKUs will be used; do not invent an action.
- “Bookings are server-paged” → if the endpoint supports only status and page, recommend keeping the existing status links and using the table's pager. If global search is requested, offer **Defer search (Recommended)** or **Scope a backend extension**. Don't search only the visible page. For fixed 20, omit Settings and do not duplicate the pager.
- “Assignee options come from a service” → check dataset-wide filtering, authorized option search and exact-ID label lookup separately. Explain any gap with a concrete case: “A bookmarked assignee filter can return zero rows. How should we get the person's name?” If a lookup needs backend work, offer to scope it or defer the feature. Establish what users see while names load or become unavailable, how they clear a missing choice, and whether a parent filter changes the option set. Derive technical details like cancellation from the app.
- “Bulk select all” → explain the page checkbox and selected IDs vs loaded rows. For “all matches”, require a separately scoped backend workflow or choose supported page/explicit-ID selection.

## Close the interview

Before moving to the plan: every required feature has an owner and an observable example, optional ideas are decided or deferred, and the developer has chosen among any alternatives that change the files or behavior. Otherwise ask only what is still blocking; don't invent a business or privacy rule.

When the choices are settled, recap the outcome and exclusions in the plan itself. Don't send a separate “anything else?” or “confirm the scope” prompt. If useful, invite additions in the last unresolved requirements question and resolve anything the developer adds. Discovery answers are not plan approval; ask for plan approval once after showing the completed plan.
