# Slice 5 — Server recipe and packed consumers

At the time of these checks, the [Project Work recipe](../server-recipe.md) ran at `/server.html` in the standalone Vite app. The handler served synthetic data over HTTP; Tableweave only rendered the supplied snapshot. The example now runs in Storybook.

## Paging preview (`ee5c661`)

- Direct HTTP checks passed: ordered sort with ties spanning pages, normalized search before pagination, known totals, past-end clamping, zero matches, and rejection of invalid page sizes, unsupported fields and duplicate sorts.
- Chromium verified page navigation, an obsolete snapshot retaining its rows and range during a delayed request and simulated 503, disabled selection and pager controls, successful Retry, ordered sort in the outgoing request, and fresh no-results recovery. A separate simulated page shrink adopted the returned index without a second request and verified that Load limit started at page one.
- `pnpm typecheck`, `pnpm check:package`, and the existing Project Work renderer journey passed.

The delay, failure, and shrink in the browser were controlled fixtures.

## Builder and scope checks

- A direct HTTP comparison matched the client evaluator's ordered row IDs and totals in 10 cases: empty Any, the six allowlisted operators, and combinations with All/Any, repeated same-field rules, and Name search. Zero, inclusive endpoints, missing values and inverted comparisons were covered. Invalid ranges, types, fields, assignee IDs, and operands on presence rules returned 400; row and choice requests in the denied scope returned 403.
- The historical Chromium server tests applied Effort and async Assignee rules through the real endpoint. They held an earlier successful search until a newer no-results page rendered, checked retained range and disabled row selection, and verified that the late reply did not restore rows. The scope journey checked that revocation clears rows, totals, selection, and open details, and that a current 403 blocks instead of offering Retry. It also checked that an empty scope gets a fresh empty page and options, and that the abandoned scope's replies cannot refill it.
- The Project Work selection and Settings journey and the Inventory details/focus journey passed alongside the server tests.

## Packed consumers

- Node 24.22.0 and pnpm 10.13.1: frozen install, `pnpm typecheck`, and `pnpm check:package` passed. The normal build now drops stale generated output before packing.
- The same `tableweave@0.0.0` tarball installed, type-checked and built with Vite 8.4.1 in two independent directories outside the workspace. Both used React 19.3.1; the styled app used HeroUI 3.2.8 and Tailwind 4.3.5. The headless app had no styled peers and emitted no CSS; neither consumer needed TanStack Query or Valibot. The styled build emitted non-blocking vendor `use client` bundler warnings.
- Served both production builds and smoke-tested in Chromium: headless filtering rendered only the matching record without loading CSS; the styled builder loaded the opt-in stylesheet and filtered by Reference. Neither page raised a runtime error.

This verifies the development recipe and browser quickstarts, not production authentication, deployment, SSR, visual sign-off, or permission to publish.

## API follow-up

- `pnpm typecheck` and `pnpm check:package` passed. The [type examples](../../tests/options.types.ts) were also checked against installed declarations in clean styled and headless consumers. The same tarball built and rendered in Chromium in both consumers; headless emitted no CSS. A direct Node render of the packed headless controller checked default, custom, numeric, and blank IDs and absent versus retained page facts; this is not general SSR support evidence.
- Five Chromium tests passed across the server and renderer specs. The new server test held the first request to confirm there was no pager, then returned a malformed `200` for a new filter while page two was displayed. Page two kept its rows and total, record controls and paging were disabled, and Retry displayed the new results. A separate simulated page shrink still adopted the corrected index without a duplicate request.
- A direct query-transition check covered no-op, duplicate rule identity without criteria or page changes, filter and sort resets, page navigation, size resets, and invalid proposals.
