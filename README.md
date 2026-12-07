# Tableweave

Tableweave is a React and TypeScript toolkit for interactive data tables. Use the styled HeroUI table for a working interface, or use the CSS-free headless controller to render your own. Your app keeps control of its routes, data, authorization, formatting, and theme.

**0.1.0 is a public preview for evaluation and contributions.** The API can change. React 19, HeroUI 3.2.8, Tailwind 4, and Vite/Chromium were exercised; broad SSR and production app support are not established. See the [release notes](https://github.com/mohamedtsx/tableweave-react/releases/tag/v0.1.0) for known limits.

- **Organize records:** typed flat columns and custom cells, sorting, visibility and paging.
- **Find records:** six quick-filter presets and a flat All/Any rule builder, with custom operators and async choices.
- **Act on records:** eligible-row selection, app-owned bulk and row actions, and a responsive record drawer.
- **Fit the app:** complete client datasets or app-owned server paging; styled English and Arabic controls with RTL layout and English fallback.

## Quickstart

Install Tableweave from [npm](https://www.npmjs.com/package/tableweave) in a React 19 app:

```sh
npm install tableweave
```

To install 0.1.0 without the npm registry, use the [GitHub release tarball](https://github.com/mohamedtsx/tableweave-react/releases/download/v0.1.0/tableweave-0.1.0.tgz) as the argument to `npm install`.

### Styled HeroUI table

Use `@heroui/react` and `@heroui/styles` 3.2.8 (the tested version), with Tailwind CSS 4 configured for your app:

```sh
npm install @heroui/react@3.2.8 @heroui/styles@3.2.8 tailwindcss@^4
```

Import the stylesheet after Tailwind and HeroUI in the app's CSS entry:

```css
@import "tailwindcss";
@import "@heroui/styles";
@import "tableweave/heroui.css";
```

```tsx
import { useTableweave, type TableweaveColumn } from "tableweave";
import { DataTable } from "tableweave/heroui";

type Order = { id: string; name: string; amount: number };

const columns: TableweaveColumn<Order>[] = [
  { id: "name", header: "Order", accessor: (row) => row.name, filter: "text" },
  { id: "amount", header: "Amount", accessor: (row) => row.amount, sortable: true,
    cell: (row) => `$${row.amount.toFixed(2)}` },
];

export function OrdersTable({ rows }: { rows: Order[] }) {
  const table = useTableweave({ rows, columns, initialPageSize: 10 });
  return <DataTable table={table} label="Orders" showSettings />;
}
```

Use a stable, unique string `row.id` or pass `getRowId`. Omit `initialPageSize` for an unpaginated client table. Built-in styled copy follows the app's HeroUI/React Aria locale provider; layout follows document `dir`. App columns, choices and actions keep their own localization.

### Headless

Import only `tableweave` and use the returned TanStack table model. No HeroUI, Tailwind or stylesheet is required.

```tsx
import { useTableweave, type TableweaveColumn } from "tableweave";

type Order = { id: string; name: string };
const columns: TableweaveColumn<Order>[] = [
  { id: "name", header: "Order", accessor: (row) => row.name },
];

export function HeadlessOrders({ rows }: { rows: Order[] }) {
  const table = useTableweave({ rows, columns });
  return (
    <table aria-label="Orders">
      <thead><tr><th scope="col">Order</th></tr></thead>
      <tbody>{table.getRowModel().rows.map((row) => (
        <tr key={row.id}><td>{row.original.name}</td></tr>
      ))}</tbody>
    </table>
  );
}
```

See the [headless playground](playground/headless.tsx) for rendering visible columns and controlling visibility.

### Server paging

Pass `query`, `onQueryChange`, and `server: { page }` instead of `rows`. The app validates the response and supplies one snapshot with the actual displayed rows, total, and page. Tableweave never filters, sorts or paginates that snapshot locally. Start with the [server recipe](docs/server-recipe.md) and [feature-local integration guide](docs/usage.md).

## Try the playground

```sh
git clone https://github.com/mohamedtsx/tableweave-react.git
cd tableweave-react
pnpm install --frozen-lockfile
pnpm dev
```

Use Node 22.12+ on the Node 22 line or Node 24+, with pnpm 10.13.1. Open the URL Vite prints for **Project Work**, then try `/inventory.html` for selection and the drawer, `/filters.html` for filter editors, `/headless.html` for unstyled output, or `/server.html` for the synthetic server recipe. **Demo language** is available on the filters and server pages.

## Contribute

See [Contributing](CONTRIBUTING.md), the [behavior contract](docs/behavior.md), and the [changelog](CHANGELOG.md). Use [GitHub Issues](https://github.com/mohamedtsx/tableweave-react/issues) for bugs and proposals; report vulnerabilities [privately](SECURITY.md).

[MIT](LICENSE). Third-party icon attribution remains in [the icon notice](src/heroui/ui/icons/LICENSE.txt).
