# Changelog

## 0.1.1 — public preview

- Add `formatDate`, `formatDateRange`, and `formatTimestamp` for opt-in cell formatting. Missing data cells display an em dash.
- Add presentation-only **Settings → Layout** toggles for single-line cells and vertical separators.
- Keep tab labels on one line, restore calendar shortcuts, and add clear actions to choice preset menus. Keep toolbar controls usable alongside the floating bulk bar.
- Replace the repository demos with one interactive Storybook workspace, including simulated server paging. The workspace and integration skill are not part of the npm package.

The [preview support limits](https://github.com/mohamedtsx/tableweave-react/releases/tag/v0.1.0) still apply. Stock HeroUI contrast issues remain open.

## 0.1.0 — public preview

- One ESM package with a typed, CSS-free controller and opt-in HeroUI renderer and CSS.
- Client sorting, visibility, paging, recovery, six quick-filter presets, and a flat rule builder covering 12 editor presentations, custom operators and async choices.
- Eligible-row selection and bulk actions, custom row actions, and responsive details.
- App-owned known-total server paging with a runnable synthetic recipe.
- Built-in English and Arabic styled controls, English fallback and Latin digits.

The API is still provisional. The stock grid, pager accent, popovers and pickers differ from the desktop design specimens; the RTL drawer rests at logical end but retains HeroUI's stock animation. The preview does not claim broader SSR support, a verified production app integration, or final visual sign-off. The optional `tableweave-integrate` agent skill remains experimental and is not in the package.
