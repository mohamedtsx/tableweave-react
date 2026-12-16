# Keep filter rules intact across URL navigation

**Save `next.builder` with its rule IDs.** The built-in editor generates each ID. Keep it when accepting a proposal, editing a rule, or restoring browser history. If you create a rule yourself, assign a unique ID once when creating it.

If the first filter works but the rules bar stays closed, compare the proposed ID with the one your URL parser returns. The editor waits for that exact ID before opening the bar and returning focus. Generating `rule-0` from the position loses that signal. Two identical rules can also have different IDs, so comparing criteria cannot reliably identify them.

## Browser example

After the [styled setup](quickstart.md#styled-heroui-table), render `<WorkTable />` in a client-side React app. This example uses the browser URL as the accepted query and a synthetic server page. It supports one field, two operators without operands, and a fixed page size. With a router, use its validated search parameters and navigation instead of the History API below.

```tsx
import { useSyncExternalStore } from "react";
import { useTableweave } from "tableweave";
import type { FilterRule, TableweaveColumn, TableweaveQuery } from "tableweave";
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
  if (!raw) return initial;
  try {
    const { builder: { join, rules }, pageIndex } = JSON.parse(raw);
    if ((join !== "all" && join !== "any") || !Array.isArray(rules) ||
        !Number.isSafeInteger(pageIndex) || pageIndex < 0) return initial;
    const seen = new Set<string>();
    const accepted: FilterRule[] = [];
    for (const { id, fieldId, operator, value } of rules) {
      if (typeof id !== "string" || !id.trim() || seen.has(id) || fieldId !== "category" ||
          (operator !== "empty" && operator !== "not-empty") || value !== undefined) return initial;
      seen.add(id);
      accepted.push({ id, fieldId, operator });
    }
    return { ...initial, builder: { join, rules: accepted }, pagination: { pageIndex, pageSize: 10 } };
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
  url.searchParams.set("work", JSON.stringify({ builder: next.builder, pageIndex: next.pagination.pageIndex }));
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

1. From a clean URL, dismiss **Filters** with Escape. The bar stays closed. With `<WorkTable reject />`, choosing **Category → is not empty** also leaves the URL and results unchanged.
2. With `<WorkTable />`, accept the first rule. The bar opens and focus returns to **Filters**. Copy the URL into a new tab: the rule and its ID survive.
3. Choose **Rule 1 options → Duplicate**. Both IDs appear in the URL but the request still contains one operator. Negate the second rule, then remove it. The first rule keeps its ID and operator.
4. Use Back and Forward. Each history entry restores its own IDs, order and page without pushing another entry. The URL stores accepted rules, not the user's choice to collapse the bar.
