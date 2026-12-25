# Keep filter rules intact across URL navigation

**Save `next.builder` with its rule IDs.** The built-in editor generates each ID. Keep it when accepting a proposal, editing a rule, or restoring browser history. If you create a rule yourself, assign a unique ID once when creating it.

If the first filter works but the desktop rules bar stays closed, compare the proposed ID with the one your URL parser returns. The editor waits for that exact ID before opening the bar and returning focus. Generating `rule-0` from the position loses that signal. Two identical rules can also have different IDs, so comparing criteria cannot reliably identify them.

## Store and restore a builder

`serializeBuilder(next.builder)` returns a JSON-compatible object with `join`, `ids` and `rules`. The ID at each index belongs to the rule at that index. Keep the arrays together, including duplicate criteria. Operands retain their JSON values, including `null`; rules without an operand omit `value`.

Pass the decoded object to `deserializeBuilder(stored, { validateRule })`. It returns a `BuilderQuery` or `undefined` for invalid structure, extra keys, blank or repeated IDs, mismatched lengths, invalid JSON operands or a rejected criterion. Operand nesting is limited to 64 containers. The optional predicate receives a criterion without its ID and its zero-based index. Use a non-throwing schema check for your fields, operators and values. Enforce application size limits before decoding and handle older links explicitly. The helpers do not read history or accept proposals.

## Browser example

After the [styled setup](quickstart.md#styled-heroui-table), render `<WorkTable />` in a client-side React app. This example uses the browser URL as the accepted query and a synthetic server page. It supports one field, two operators without operands, and a fixed page size. With a router, use its validated search parameters and navigation instead of the History API below.

```tsx
import { useSyncExternalStore } from "react";
import { deserializeBuilder, serializeBuilder, useTableweave } from "tableweave";
import type { TableweaveColumn, TableweaveQuery } from "tableweave";
import { DataTable } from "tableweave/heroui";

type Work = { id: string; category: string };
const columns: TableweaveColumn<Work>[] = [{
  id: "category", header: "Category", accessor: row => row.category,
  filter: { kind: "text", operators: ["empty", "not-empty"] },
}];
const initial: TableweaveQuery = {
  builder: { join: "all", rules: [] }, presets: {}, sorting: [],
  pagination: { pageIndex: 0, pageSize: 10 },
};

function readQuery(search: string): TableweaveQuery {
  const raw = new URLSearchParams(search).get("work");
  if (!raw || raw.length > 8192) return initial;
  try {
    const { builder: stored, pageIndex } = JSON.parse(raw);
    if (!Number.isSafeInteger(pageIndex) || pageIndex < 0) return initial;
    const builder = deserializeBuilder(stored, {
      validateRule: ({ fieldId, operator, value }) => fieldId === "category" &&
        (operator === "empty" || operator === "not-empty") && value === undefined,
    });
    if (!builder) return initial;
    return { ...initial, builder, pagination: { pageIndex, pageSize: 10 } };
  } catch {
    return initial;
  }
}

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener("work-query", notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener("work-query", notify);
  };
}

function accept(next: TableweaveQuery) {
  const url = new URL(location.href);
  const raw = JSON.stringify({ builder: serializeBuilder(next.builder), pageIndex: next.pagination.pageIndex });
  if (raw.length > 8192) return;
  url.searchParams.set("work", raw);
  history.pushState(history.state, "", url);
  window.dispatchEvent(new Event("work-query")); // pushState does not fire popstate.
}

// Only the data request collapses equivalent clauses. Category is the only field.
function requestFor({ builder, pagination }: TableweaveQuery) {
  const operators = [...new Set(builder.rules.map(rule => rule.operator))].sort();
  return { operators, join: operators.length > 1 ? builder.join : "all", ...pagination };
}

const records = Array.from({ length: 24 }, (_, i) => ({
  id: String(i), category: i % 2 ? "Design" : "",
}));
function fixturePage({ operators, join, pageIndex, pageSize }: ReturnType<typeof requestFor>) {
  const matches = records.filter(row => {
    const tests = operators.map(op => op === "empty" ? !row.category : !!row.category);
    return !tests.length || (join === "all" ? tests.every(Boolean) : tests.some(Boolean));
  });
  const index = Math.min(pageIndex, Math.max(0, Math.ceil(matches.length / pageSize) - 1));
  return { rows: matches.slice(index * pageSize, (index + 1) * pageSize), rowCount: matches.length,
    pagination: { pageIndex: index, pageSize } };
}

export function WorkTable({ reject = false }: { reject?: boolean }) {
  const search = useSyncExternalStore(subscribe, () => location.search);
  const query = readQuery(search);
  const request = requestFor(query);
  const table = useTableweave({ columns, query, server: { page: fixturePage(request) },
    onQueryChange: next => { if (!reject) accept(next); } });
  return <DataTable table={table} label="Work" />;
}
```

For a real endpoint, send `JSON.stringify(request)` and use `JSON.stringify([scopeGeneration, request])` as the cache key. Include all supported fields, normalized operands, presets and ordered sorts when extending this example. Validate on the server and follow the [page and scope contract](server-recipe.md). Keep IDs out of both the payload and cache key even though they remain in the URL.

## Check the integration

These steps describe desktop. On [small screens](behavior.md#builder-visibility), **Filters** opens the first rule picker directly. Reopen **Filters** to inspect restored rules or use **+ Filter** to add another.

1. From a clean URL, dismiss **Filters** with Escape. The bar stays closed. With `<WorkTable reject />`, choosing **Category → is not empty** also leaves the URL and results unchanged.
2. With `<WorkTable />`, accept the first rule. The bar opens and focus returns to **Filters**. Copy the URL into a new tab: the rule and its ID survive.
3. Choose **Rule 1 options → Duplicate**. Both IDs appear in the URL but the request still contains one operator. Negate the second rule, then remove it. The first rule keeps its ID and operator.
4. Use Back and Forward. Each history entry restores its own IDs, order and page without pushing another entry. The URL stores accepted rules, not the user's choice to collapse the bar.
