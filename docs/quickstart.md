# Manual quickstart

Install the [Tableweave preview](https://www.npmjs.com/package/tableweave) in a React 19 app:

```sh
npm install tableweave@preview
```

You can also install the [0.1.0 GitHub release tarball](https://github.com/mohamedtsx/tableweave-react/releases/download/v0.1.0/tableweave-0.1.0.tgz) by passing its URL to `npm install`. The API can change. See the [public preview release notes](https://github.com/mohamedtsx/tableweave-react/releases/tag/v0.1.0) for support limits.

## Styled HeroUI table

Use `@heroui/react` and `@heroui/styles` 3.2.9 for bottom-sheet keyboard support, with Tailwind CSS 4 configured for your app:

```sh
npm install @heroui/react@3.2.9 @heroui/styles@3.2.9 tailwindcss@^4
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

## Headless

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

Switch **Controls → Renderer** to **Native HTML** in the [live Playground](https://mohamedtsx.github.io/tableweave-react/) to compare the headless and styled renderers.

For next steps, see the [feature-local integration guide](usage.md) and the [server paging recipe](server-recipe.md).
