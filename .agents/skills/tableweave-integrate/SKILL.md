---
name: tableweave-integrate
description: Plan and implement a data table in an app that already uses Tableweave. Ask about requirements, propose the file structure, and wait for approval before editing.
metadata:
  status: internal-preview
---

# Build a Tableweave Table

Use this skill to deliver a working feature-local React table, not to install Tableweave, maintain its package, or operate its in-table filter builder. Prefer the styled entry. Recommend the app's plain table or list instead for a static display; interactive workflows have no minimum row count.

## 1. Inspect read-only

Find the target app and its repo instructions. Inspect its installed Tableweave manifest, lockfile resolution, public exports/declarations, and styled peers and CSS. Follow the installed contract, not a newer example. If missing or incompatible, report what needs resolving and stop; don't install, upgrade, or switch renderers silently.

Trace the existing screen, domain row type/key, router and source of accepted query, real data/choice operations, authorization and mutation ownership, recovery and rollback, theme and locale, and the app's verification rules. Before proposing files for approval, search existing tests and their guides for the route and policy being changed, including assertions that the feature is absent. Read code and schemas, not secrets or live private records. Separate confirmed facts from decisions still needed. Read the [feature-domain tree and API notes](references/features.md) before offering features.

## 2. Interview the developer

Use the host's native Ask modal (`question` in OpenCode). Ask 1–3 related questions at a time; base the next batch on the answers. Use multi-select (`multiple: true` in OpenCode) for independent choices like columns to show or optional controls; use single choice for exclusive decisions and ask about column order separately if needed. If there is no interactive tool, ask in chat and wait; a dismissed question is not consent.

Run the [Tableweave feature picker](references/interview.md#make-optional-features-visible) explicitly after inspecting the app and before closing discovery. Ask about table controls themselves, not just columns, placement, or record actions. Make recommended controls selectable or explicitly confirm an itemized baseline; don't treat them as selected just because they're sensible defaults. Put ready controls and useful options requiring app/backend work in separate groups. Name relevant unsupported options without offering them as available. Demo controls, data, and actions aren't app capabilities.

Don't re-ask settled facts. Turn choices into a brief with the user goal, each required feature's owner and observable outcome, and what is left out. Resolve required gaps by narrowing, deferring with the developer's agreement, or separately scoping a supported extension. Stop at the brief if a required decision is unresolved. Once decisions are settled, go directly to the plan. If useful, invite other constraints in the last requirements question; don't add a separate closing or pre-approval confirmation.

## 3. Show the final plan and wait

Use [integration patterns](references/integration.md) to fit the app. Fill out the [final plan template](references/plan-template.md) from the interview. Show it in chat with the agreed behavior, explicit exclusions, data and access boundaries, annotated directory tree, verification, and rollback. Use a nested tree, not a flat path list; show it before asking for approval. Don't write the plan into the app.

Default to no new test files; reuse the smallest relevant checks when warranted or required by the app. If the app leaves a real choice about adding a regression test, offer focused local checks without new files as the recommended option and explain what a permanent test would catch.

After presenting the plan, ask **“Approve this table plan and these file changes?”** once, as a separate single-choice prompt with **Approve & implement**, **Revise plan**, or **Stop**. Approval must explicitly refer to this plan after it was shown; prior permission, silence, a tool permission prompt, or an ambiguous response is not approval. Before approval: no edits, file-generating commands, installs, migrations, or service writes. On dismissal or decline, stop. Once approved, continue without another confirmation for implementation details or fixes within the approved plan. Ask again only for a requested revision or a material change to the approved paths, behavior, dependency, data scope, or side effects; explain the specific change and get approval before making it.

## 4. Implement and verify

Use only the installed public entries. Wire the complete table into the approved screen using the app's domain types, data/auth ownership, routes, localization, styling and real approved actions. Reuse app primitives. A fixture-only preview is complete only if it was approved; no fake rows or dead actions in an app integration. Don't hide unsupported operations by approximating them on a page.

For server paging, reuse the app's query/cache layer. Key requests by access scope and effective search, filters, ordered sorts, page index, and size. During a permitted transition, keep the last successful snapshot (rows, total, and page coordinates) together; use retained recovery so the footer stays mounted during navigation. Never pair old rows with requested page metadata. Cancel or ignore superseded responses, and discard scoped snapshots and cache entries on access loss. Check the installed recovery API before wiring any per-preset pending indicator.

Run only the agreed verification, using local/dev data. Before calling the work done, compare your changes and results with the approved revision: included behavior matches, excluded features stayed out, and only approved paths and side effects were touched by this work. Report changed paths, results against the agreed features, exact checks run or skipped, and anything incomplete or unverified. Don't commit, push, deploy, access production data, or publish unless separately authorized. The skill is guidance for an agent, not a replacement for app permissions or a tool-level write lock.
