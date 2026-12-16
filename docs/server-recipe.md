# Server-paged Project Work

Use **Server simulation** in the [Storybook workspace](http://localhost:6006/?path=/story/playground--workspace) to explore the manual page contract. It uses synthetic data with explicit response and scope controls, not a network API or authentication. The old runnable HTTP example was removed with the other demo stories; its [prior results](evidence/slice-5-server-preview.md) are historical. In production derive scope from the app's trusted session, authorize every data and choice request, and translate the allowlisted operations into datastore queries.

For a real app, keep its existing routing and data layer and follow the [feature-local server adapter layout](usage.md#add-an-adapter-for-server-paging) instead of copying the demo's folder tree or scope implementation.

## Query and page contract

- Keep rule IDs and duplicate rules in the controlled query through direct links and history navigation. Strip IDs and collapse equivalent clauses only when deriving the request and cache key. See the [URL-backed example](url-filters.md).
- The app owns a controlled Tableweave query and requests data with its own cache or fetch layer. The request identity includes a scope generation, normalized record search, effective builder clauses, ordered sorts, and pagination. It excludes drafts, presentation-only rule IDs, and equivalent duplicate clauses. Abort page requests on key changes; never accept an earlier response as the active snapshot.
- Validate request JSON against the app's supported operations. Empty groups are neutral; missing values cannot match negative comparisons and zero is a valid effort. Record search stays outside the builder. Apply filters before ordered sort and a stable-ID tie-breaker, then paginate. Keep the allowlist narrow rather than assuming the backend implements all client operators.
- The response includes rows, matching count, actual page coordinates and whether the authorized dataset has records. Validate it before putting it in the cache. A malformed success follows the ordinary failure path and cannot replace a valid snapshot. A past-end request clamps to the final page in the same response. The app adopts the corrected index without sending a duplicate request.
- The renderer runs in manual mode: it does not re-filter, re-sort, or re-page the response. During a page/search/sort transition the old range and rows stay together; obsolete actions and page navigation are disabled until fresh data arrives. An explicit retry belongs to the app. Fresh zero matches have a different message from an empty source.

Supply `server: { page }` to `useTableweave`, where `page` is the whole displayed snapshot or `undefined`. In a headless toolbar, use `table.getState().pagination` for accepted intent (e.g. requested size). Use `getTableweavePage(table)` for the footer's displayed facts; it returns `undefined` when no server page is displayed. Request validation, the transport, and the page lifecycle belong to the app, not the package.

## Scope boundaries

Use the demo controls to revoke access, restore Project Work, or open an authorized empty dataset. A known scope change or a current HTTP 401/403 closes the scoped table immediately, discards the retained snapshot, and removes its query cache. Remount under a new key to clear query, selection, details and option-picker state. The Assignee loader uses the same scope and receives an abort signal from the picker. Ordinary request failures retain a prior snapshot only within the same scope; a stale denial from an abandoned request must not lock the current view. The unauthorized UI never shows rows, totals or Retry. This recipe does not add production authentication, cursors, a datastore dependency or a second accepted query.
