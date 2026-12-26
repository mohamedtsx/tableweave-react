---
name: tableweave-integrate
description: Add or adapt a Tableweave table in an existing React app, including saved Settings, responsive cards (Gallery), filters, actions and server paging. Inspect installed support, agree on behavior and files, and wait for approval before editing.
metadata:
  status: internal-preview
---

# Integrate a Tableweave table

Use this skill to deliver a working feature-local React table, not to install Tableweave, maintain its package, or operate its in-table filter builder. Prefer the styled entry. Recommend the app's plain table or list instead for a static display; interactive workflows have no minimum row count.

## 1. Inspect read-only

Find the target app and its repo instructions. Resolve Tableweave from the consuming workspace. Check its manifest, lockfile source, public declarations, styled peers and CSS. A registry release and a local build can share a version. Use the [capability checks](references/features.md#version-specific-capabilities) before promising a prop or built-in interaction. If a required dependency is missing or incompatible, explain what needs resolving and stop. Never silently install, upgrade or switch renderers.

Trace the existing screen, domain row type/key, router and source of accepted query, real data/choice operations, authorization and mutation ownership, recovery and rollback, theme and locale, and the app's verification rules. Before proposing files for approval, search existing tests and their guides for the route and policy being changed, including assertions that the feature is absent. Read code and schemas, not secrets or live private records. Separate confirmed facts from decisions still needed. Read the [feature-domain tree and API notes](references/features.md) before offering features.

For remote filters, trace three paths separately: how rows are filtered, how [names for saved IDs](references/integration.md#applied-choice-labels) appear on a fresh visit, and how the [open picker loads options](references/integration.md#stable-choice-loaders). Identify the authorized data source and any missing operation for each path.

## 2. Interview the developer

Use the host's native Ask modal (`question` in OpenCode). Ask 1–3 related questions at a time; base the next batch on the answers. Use multi-select (`multiple: true` in OpenCode) for independent choices like columns to show or optional controls; use single choice for exclusive decisions and ask about column order separately if needed. If there is no interactive tool, ask in chat and wait; a dismissed question is not consent.

Use the [feature picker](references/interview.md#make-optional-features-visible) before closing discovery. For a new table, offer relevant controls alongside columns and actions. For an existing table, state what will stay intact and limit the picker to the requested change. Distinguish ready choices, features needing app/backend work and unavailable options. Recommend a concrete combination and let the developer choose. For narrow screens or panels, cover [table versus cards](references/interview.md#narrow-layouts) and the fields users need first. Built-in responsive controls need no extra opt-in.

Don't re-ask settled facts. Turn choices into a brief with the user goal, each required feature's owner and observable outcome, and what is left out. Resolve required gaps by narrowing, deferring with the developer's agreement, or separately scoping a supported extension. Stop at the brief if a required decision is unresolved. Once decisions are settled, go directly to the plan. If useful, invite other constraints in the last requirements question; don't add a separate closing or pre-approval confirmation.

## 3. Show the final plan and wait

Use [integration patterns](references/integration.md) to fit the app. Fill out the [final plan template](references/plan-template.md) from the interview. Show it in chat with the agreed behavior, explicit exclusions, data and access boundaries, annotated directory tree, verification, and rollback. Use a nested tree, not a flat path list; show it before asking for approval. Don't write the plan into the app.

Default to no new test files; reuse the smallest relevant checks when warranted or required by the app. If the app leaves a real choice about adding a regression test, offer focused local checks without new files as the recommended option and explain what a permanent test would catch.

After presenting the plan, ask **“Approve this table plan and these file changes?”** once, as a separate single-choice prompt with **Approve & implement**, **Revise plan**, or **Stop**. Approval must explicitly refer to this plan after it was shown; prior permission, silence, a tool permission prompt, or an ambiguous response is not approval. Before approval: no edits, file-generating commands, installs, migrations, or service writes. On dismissal or decline, stop. Once approved, continue without another confirmation for implementation details or fixes within the approved plan. Ask again only for a requested revision or a material change to the approved paths, behavior, dependency, data scope, or side effects; explain the specific change and get approval before making it.

## 4. Implement and verify

Use only the installed public entries. Wire the complete table into the approved screen using the app's domain types, data/auth ownership, routes, localization, styling and real approved actions. Reuse app primitives. A fixture-only preview is complete only if it was approved; no fake rows or dead actions in an app integration. Don't hide unsupported operations by approximating them on a page.

For [responsive presentation](references/integration.md#responsive-presentation), keep one table instance, query and pager. Use the installed renderer's controls. Only add a card renderer when approved and supported.

For [saved Settings](references/integration.md#settings-and-preferences), separate sparse overrides from the accepted query. Confirm the app's storage scope, load-limit precedence and per-width layout behavior before adding writes.

For server paging, reuse the app's query/cache layer. Reflect accepted intent while a request is pending. Keep displayed rows, totals and page coordinates together under the app's retention policy. Follow the [server page](references/integration.md#known-total-server-page) and [progress](references/integration.md#retained-request-feedback) guidance. Keep option loaders stable as labels and rows change. Discard scoped data on access loss, including cached choices and selected labels.

Run only the agreed verification, using local/dev data. Before calling the work done, compare your changes and results with the approved revision: included behavior matches, excluded features stayed out, and only approved paths and side effects were touched by this work. Report changed paths, results against the agreed features, exact checks run or skipped, and anything incomplete or unverified. Don't commit, push, deploy, access production data, or publish unless separately authorized. The skill is guidance for an agent, not a replacement for app permissions or a tool-level write lock.
