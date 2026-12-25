# Changelog

## 0.1.5 — public preview

- [#25](https://github.com/mohamedtsx/tableweave-react/issues/25): The toolbar adapts to its container, keeps presets in app order and shows active filter and sort counts. On phones, Filters, Sort and Settings open in sheets. Bulk actions now open in an **Actions** sheet at every width.
- [#26](https://github.com/mohamedtsx/tableweave-react/issues/26): Opt into [Gallery](docs/usage.md#show-records-as-cards) with `gallery.renderCard`. Cards share the table's selection, actions, query and pagination. Switching layouts stays stable when a scrollbar disappears.
- [#21](https://github.com/mohamedtsx/tableweave-react/issues/21) and [#22](https://github.com/mohamedtsx/tableweave-react/issues/22): Set `refreshEffect` to dim, pulse or leave retained cells unchanged. Use `TableRecovery.pending` to show progress at the initiating control.
- [#24](https://github.com/mohamedtsx/tableweave-react/issues/24): A field with one value-taking operator opens its value editor directly. Applied choice labels follow updated `ChoiceSource.items` and discard remembered names when the loader changes.

## 0.1.4 — preview

- [#17](https://github.com/mohamedtsx/tableweave-react/issues/17): [Store and restore builder rules](docs/url-filters.md) with `serializeBuilder` and `deserializeBuilder` from the headless entry.

- [#18](https://github.com/mohamedtsx/tableweave-react/issues/18): Accepting a controlled record search no longer erases newer typing or cancels its pending debounce.

## 0.1.3 — preview

- `useTableweave` accepts [`initialColumnVisibility`](docs/usage.md#start-with-some-columns-hidden) for client and server data, including server-rendered HTML.
- Single-select presets no longer include **Clear selection**. [Supply an optional `id: null` reset choice and a `defaultValue`](docs/usage.md#configure-a-single-select-preset).
- Deprecated `DataTable`’s `details` prop, `RecordDetails` and `DetailsContext`. Existing integrations keep working until a future breaking release. [Use `rowActions` for app-owned record views](docs/usage.md#migrate-from-details-to-rowactions).

## 0.1.0 — public preview

- One ESM package with a typed, CSS-free controller and opt-in HeroUI renderer and CSS.
- Client sorting, visibility, paging, recovery, six quick-filter presets, and a flat rule builder covering 12 editor presentations, custom operators and async choices.
- Eligible-row selection and bulk actions, custom row actions, and responsive details.
- App-owned known-total server paging with a runnable synthetic recipe.
- Built-in English and Arabic styled controls, English fallback and Latin digits.

The API is still provisional. The stock grid, pager accent, popovers and pickers differ from the desktop design specimens; the RTL drawer rests at logical end but retains HeroUI's stock animation. The preview does not claim broader SSR support, a verified production app integration, or final visual sign-off. The optional `tableweave-integrate` agent skill remains experimental and is not in the package.
