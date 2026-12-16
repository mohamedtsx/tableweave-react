# Tableweave

[![npm version](https://img.shields.io/npm/v/tableweave.svg)](https://www.npmjs.com/package/tableweave) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/mohamedtsx/tableweave-react/blob/develop/LICENSE)

Tableweave pairs a React and TypeScript data table toolkit with **`tableweave-integrate`**, an AI skill for OpenCode. Describe what people need to do with your data. The skill helps you choose the right filters, paging, and actions, then wires them into your existing feature. Your app keeps its data fetching and access rules.

**[Start with the integration skill](#start-with-the-integration-skill)** · [Try the live playground][playground] · [npm package](https://www.npmjs.com/package/tableweave)

## Start with the integration skill

1. **Install Tableweave** in your React 19 app:
   ```sh
   npm install tableweave@preview
   ```
2. **Add the skill to your app.** Copy the entire [`tableweave-integrate` folder][skill], including `references/`, into your app’s `.agents/skills/` directory. npm installs the runtime; OpenCode reads the skill from `.agents/skills/tableweave-integrate/SKILL.md`.
3. **Open your app in OpenCode** and describe one workflow. For example:
   ```text
   @tableweave-integrate Add a table to our inventory page so staff can filter
   by stock status, sort by quantity, and open an item’s details. Use our existing inventory API.
   ```

The skill checks your installed version and asks about decisions that affect the implementation, such as whether stock filters should run locally or on the server. You get a plan showing which files will change, which behavior to check, and what the backend needs to support. Review or revise it, then approve it to start implementation.

## Explore the playground

[![Tableweave showing six project work items with status tabs, filters, row selection, and details actions](https://raw.githubusercontent.com/mohamedtsx/tableweave-react/develop/docs/images/tableweave-playground.png)][playground]

Select **Blocked** to narrow the table, then choose **Open** on a matching row. The Playground uses `rowActions` to open its own HeroUI drawer. Use **Controls** to try Arabic right-to-left layout or compare local data with simulated server paging.

## Choose a renderer

| | Use it when… | What you get |
| --- | --- | --- |
| **Styled** · `tableweave/heroui` | You want a ready-made table for your app. | HeroUI controls for search, filter rules, sorting and selection, with slots for row and bulk actions. Built-in labels support English and Arabic. |
| **Headless** · `tableweave` | You already have table components or a design system. | A typed `useTableweave` hook that returns a TanStack Table model. You supply the markup; no HeroUI, Tailwind, or stylesheet is required. |

Both paths support local rows and app-managed server pages. Tableweave is in public preview; its API may change.

For the styled renderer, follow the [HeroUI and Tailwind setup][styled]. If you prefer to integrate by hand, the manual quickstart includes both a [styled table][styled] and a [headless example][headless].

## Guides

- [Playground scenarios](https://mohamedtsx.github.io/tableweave-react/?path=/docs/playground--start-here) — compare renderers, data modes, and recovery states.
- [Feature integration](https://github.com/mohamedtsx/tableweave-react/blob/develop/docs/usage.md) — organize columns, actions, and table state alongside an app feature.
- [Migrate from `details` to `rowActions`](https://github.com/mohamedtsx/tableweave-react/blob/develop/docs/usage.md#migrate-from-details-to-rowactions) — open your app’s drawer, dialog or page.
- [Server paging](https://github.com/mohamedtsx/tableweave-react/blob/develop/docs/server-recipe.md) — connect query changes to your own endpoint and handle pending pages and stale responses.
- [Skill workflow](https://github.com/mohamedtsx/tableweave-react/blob/develop/docs/usage.md#agent-assisted-integration-internal-preview) — see how the integration preview handles feature choices, version checks, and plan approval.

[Changelog](https://github.com/mohamedtsx/tableweave-react/blob/develop/CHANGELOG.md) · [Contributing](https://github.com/mohamedtsx/tableweave-react/blob/develop/CONTRIBUTING.md) · [Security](https://github.com/mohamedtsx/tableweave-react/blob/develop/SECURITY.md) · [Icon attribution](https://github.com/mohamedtsx/tableweave-react/blob/develop/src/heroui/ui/icons/LICENSE.txt)

[playground]: https://mohamedtsx.github.io/tableweave-react/?path=/story/playground--workspace
[skill]: https://github.com/mohamedtsx/tableweave-react/tree/develop/.agents/skills/tableweave-integrate
[styled]: https://github.com/mohamedtsx/tableweave-react/blob/develop/docs/quickstart.md#styled-heroui-table
[headless]: https://github.com/mohamedtsx/tableweave-react/blob/develop/docs/quickstart.md#headless
