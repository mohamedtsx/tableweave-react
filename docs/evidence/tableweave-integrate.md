# tableweave-integrate internal preview

The [consumer skill](../../.agents/skills/tableweave-integrate/SKILL.md) was authored against the private `0.0.0` runtime at `870592d`. No runtime API, dependencies, public exports, or package file list changed.

| Check | Observed |
| --- | --- |
| Copy and load | Copied only the skill folder into each separate fixture repo. In OpenCode V2 `2.0.28`, explicit skill loading by ID in an isolated session at each repo returned the skill body with no model prompt. All three relative references existed and matched the source copies. |
| Installed package | Both used the same local `pnpm build` / `pnpm pack` tarball (`sha256:5e0d68fc7dac990c9eec7db45572c715056ab94dd111d5b036780d8cec0c73fc`). Frozen strict-peer installs, `pnpm exec tsc` and `pnpm exec vite build` passed in both (Node 24.22.0, pnpm 10.13.1, HeroUI 3.2.8). Vite warned about vendor `use client` directives; no vendor changes. |
| Client inventory | Chromium checked SKU identity, currency display including zero, preset-owned Category kept out of the builder while neutral, eligible-page selection, explicit IDs across pages reaching the app's pick list, and category filtering resetting the page. Integration touched `page.tsx`, `columns.tsx` and `table.tsx` only. |
| Bookings-shaped server | Chromium checked a 47-record synthetic endpoint with fixed 20-row pages. A request for page 9 displayed `41–47 of 47` and replaced the URL with page 3 using one request. Status links reset to page 1; Back/Forward, the row link, offline fallback, blocking error and Retry, and a simulated 403 without rows/totals/actions worked. The integration left the route and validated request code unchanged; only the page and three table files changed. |

The app integrations were a hands-on walkthrough of the documented patterns, not output from an independent agent interview. The read-only/approval rules were reviewed in the loaded skill; the actual Ask interaction, including dismiss, decline, revise, explicit approval, and chat fallback, was not exercised. For the live check, start a fresh session in a disposable app, ask to integrate a table, check the diff before answering and again after **Revise plan** or **Stop**, and verify that only files in the accepted tree change after **Approve & implement**. The approval rule is not a sandbox or automated write permission. This fixture evidence does not cover real-app integration, production authorization, or public release readiness.

## Consumer feedback follow-up

Read the npm `0.1.0` and `0.1.1` tarballs without installing or executing either. Both matched registry SHA-512 integrity. Only `0.1.1` exported the three date formatters and contained the Layout controls under styled Settings. The [feature reference](../../.agents/skills/tableweave-integrate/references/features.md#version-specific-capabilities) records that difference. This was a static comparison, not verification of the reported consumer install or a second integration run.
