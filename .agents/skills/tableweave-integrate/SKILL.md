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

Trace the existing screen, domain row type/key, router and source of accepted query, real data/choice operations, authorization and mutation ownership, recovery and rollback, theme and locale, and relevant local checks. Read code and schemas, not secrets or live private records. Separate confirmed facts from decisions still needed. Read [capabilities](references/capabilities.md) before offering features.

## 2. Interview the developer

Use the host's native Ask modal (`question` in OpenCode). Ask 1–3 related questions at a time; base the next batch on the answers. Recommend a supported option and explain why. Use single choice for exclusive decisions and multi-select only for feature discovery. If there is no interactive tool, ask in chat and wait; a dismissed question is not consent. See [interview](references/interview.md) for branches.

Keep a brief in the conversation: user goal, required/optional/deferred features, decision and owner, and an observable outcome for each required feature. Don't re-ask settled facts. For unsupported or unsafe semantics, explain the mismatch and ask whether to defer it, narrow the requirement, or separately scope a supported extension. Stop at the brief if a required decision is unresolved.

## 3. Propose the tree and wait

Use [integration patterns](references/integration.md) to fit the app. Show the **exact app-relative tree** before asking for approval. Label each affected file `[create]`, `[modify]`, or `[delete]` with its role; mark important untouched boundaries `[keep]`. Include any CSS, locale, test or server files. State selected/excluded behavior, data and local checks, and rollback. Don't write the plan into the app.

After presenting the tree, ask **“Approve this table plan and these file changes?”** with **Approve & implement**, **Revise plan**, or **Stop**. Approval must explicitly refer to this plan after it was shown; prior permission, silence, a tool permission prompt, or an ambiguous response is not approval. Before approval: no edits, file-generating commands, installs, migrations, or service writes. On dismissal/decline stop; on revision restate the plan and ask again. If implementation uncovers a change to the approved paths, behavior, dependency, data scope, or side effects, pause and obtain approval for the revised plan before making the change.

## 4. Implement and verify

Use only the installed public entries. Wire the complete table into the approved screen using the app's domain types, data/auth ownership, routes, localization, styling and real approved actions. Reuse app primitives. A fixture-only preview is complete only if it was approved; no fake rows or dead actions in an app integration. Don't hide unsupported operations by approximating them on a page.

Use the smallest relevant existing checks: affected type check/build where available and the highest-risk approved local journey plus an edge case. Report changed paths, observable results, exact checks and any limits/blockers. Don't commit, push, deploy, access production data, or publish unless separately authorized. The skill is guidance for an agent, not a replacement for app permissions or a tool-level write lock.
