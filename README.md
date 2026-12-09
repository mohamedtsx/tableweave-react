# Tableweave

Tableweave is a React and TypeScript toolkit for interactive data tables. Use the styled HeroUI table or the headless controller. Your app owns the data and access rules.

## Explore Storybook

**[Open the live Playground](https://mohamedtsx.github.io/tableweave-react/)** — no install needed. Try search, filters, or row selection, then use **Controls** to change the renderer, language, or data mode. The [Start here guide](https://mohamedtsx.github.io/tableweave-react/?path=/docs/playground--start-here) has shareable scenarios. Server paging is simulated in the browser.

## Quickstart

Use the **`tableweave-integrate`** skill to add a table to an existing React 19 app:

1. Install the [Tableweave preview](https://www.npmjs.com/package/tableweave): `npm install tableweave@preview`. If you want the styled renderer, follow the [HeroUI setup](docs/quickstart.md#styled-heroui-table).
2. Copy the entire [`tableweave-integrate` folder](.agents/skills/tableweave-integrate), including `references/`, into your app’s `.agents/skills/` directory. The skill is not included in the npm package.
3. Open your app in OpenCode and prompt: `@tableweave-integrate Add a table to our inventory feature.` Pick the features you tried in Storybook, review the proposed file changes, and approve the plan before it edits your app.

Prefer to write it yourself? See the [manual quickstart](docs/quickstart.md) for styled and headless examples, or the [server paging guide](docs/server-recipe.md). Tableweave and the integration skill are previews.

[Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md) · [MIT License](LICENSE) · [Icon attribution](src/heroui/ui/icons/LICENSE.txt)
