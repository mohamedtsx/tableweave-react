# Changelog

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
