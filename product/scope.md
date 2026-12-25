# Tableweave v1 scope

Based on the [Better Tableweave PRD](https://app.notion.com/p/42e61b5e626481d28418cf4774994d13) and confirmed rewrite decisions. This is the local product contract, not a list of implemented features.

## Intended workflow

React app teams provide typed rows, stable IDs, column definitions, custom cells, and enabled capabilities. The styled entry is the default route to a usable table; the headless entry works without HeroUI or CSS. Start with synthetic Project Work data, then verify reuse with a second dataset.

Design the styled workflow to fit into an existing TypeScript React feature without taking over routing, data fetching, access, localization, or the theme. Use Tableweave when table capabilities justify it, not to replace a small static table or list. See the [consumer structure](../docs/usage.md).

## Keep

- **Table:** one flat header row, typed columns and custom cells, settings for column visibility, rows per page, and [table layout](../docs/behavior.md#settings-and-client-pagination), sorting, pagination, and loading/error/empty/no-results recovery. Required columns cannot be hidden. Hiding a column does not erase sort or filter criteria.
- **Gallery:** the styled table can show the same results as a responsive list of app-designed cards. Apps opt in; users can override the width-based choice in [Layout](../docs/behavior.md#gallery).
- **Sort:** toolbar-owned; only configured fields can sort. Single sort is the default, and developers can enable multi-sort per table. Addition order determines priority. To change priority, remove and re-add a rule. Headers display direction and secondary priority; they do not trigger sorting.
- **Presets:** developer-defined tabs, record search, date, date range, select and multi-select. A preset owns all declared target fields even when neutral, hidden, or empty. Preset-owned fields never appear in the builder; overlapping ownership is invalid.
- **Builder:** searchable field/operator pickers, editable applied rule segments, a flat Match all/any list, independent same-field rules, Duplicate, Remove, configured Negate and builder-only Clear. Retain all 12 editor presentations: text, number, number range, single choice, multi-choice, Boolean, date, date range, relative date, entity, custom, and no input. Support custom operators and app-supplied static and async options.
- **Opt-in selection:** stable IDs, eligible-page select-all with mixed state, count, and app-supplied bulk actions. The floating bar covers preset controls, not the whole toolbar. Selection survives sorting and paging; effective filtering clears it by default.
- **Record views:** apps use `rowActions` for an explicit trigger and own the drawer, dialog or route. Keep the deprecated built-in Details drawer for existing integrations until a breaking release.
- **Data modes:** local mode runs on the complete dataset. In server mode, the app owns requests, validation, data, page facts, and mutations. A returned page is never re-filtered, re-sorted, or re-paginated by Tableweave.

- **Styled localization:** ship English and Arabic built-in copy, English fallback, and RTL layout. Always use `0–9` digits in built-in controls, including dates and times. Apps own their content and document direction. No custom catalog API in v1.

## Exclude or defer

- **Cut:** grouped column headers, row/column dragging or manual reordering, dedicated sort-priority controls, legacy private API parity and consumer vendor patches.
- **Defer:** nested rule groups, spreadsheet editing, virtualization, cursor APIs, dataset-wide select-all, built-in export, extra renderers, broad SSR/framework claims, automatic URL/storage persistence. No telemetry. Broader theme/RTL support requires its own evidence.
- Use one playground with shared scenarios, not a recreation of legacy apps or all prototype routes.

## Release acceptance

Before the first supported public release: working styled and headless quickstarts from clean packed installs; a second dataset using the same configuration style; scoped desktop design review and keyboard, focus, narrow-layout and recovery evidence; a full reviewed operator/editor matrix; and one working app-owned server recipe. See [verification and release](../docs/verification.md).
