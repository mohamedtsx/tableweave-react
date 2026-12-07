---
name: tableweave-verification
description: Select and run Tableweave risk-based checks with Vitest, Playwright, axe, design review, or packed consumers. Use for regression tests, test selection, release readiness, and evidence handoffs.
---

# Verify the observable result

1. First decide whether a check is warranted under the [project testing rule](../../../AGENTS.md). If there is no meaningful regression risk or explicit gate, stop without adding or running tests. Otherwise name the failure or gate, reuse existing coverage, and consider a one-off manual check before adding a permanent test. See the [verification plan](../../../docs/verification.md) for the relevant gates.
2. If verification is needed, pick the smallest relevant layer:
   - **Vitest:** table-driven operator and transition tests; use deterministic fixtures with fixed clock and timezone for date boundaries, and explicit inputs for missing, invalid, zero and false. Use [Vitest docs](https://vitest.dev/guide/) if the installed test API is unfamiliar.
   - **Playwright:** use observable roles and names, meaningful user journeys, and assertions on resulting state and focus. Use one shared axe fixture for applicable states plus explicit keyboard/focus checks. Prefer controlled responses to arbitrary timing delays; see [Playwright docs](https://playwright.dev/docs/intro) and the [accessibility guide](https://playwright.dev/docs/accessibility-testing).
   - **Design or packing:** compare the exact retained specimen for visual changes; load [package verification](../tableweave-package/SKILL.md) for the real consumer boundary. A screenshot, axe pass, or workspace import cannot establish those other kinds of acceptance.
3. For a request race, drive late and out-of-order results and assert both the displayed rows and footer. For sort parity, use deliberate primary ties and observe the order before and after paging. Label mocked or synthetic evidence as such.
4. Report the checked revision or working tree, command/scenario, fixture or environment, result, and limitations. Distinguish not run, blocked, failed and passed. Record material receipts according to the [documentation index](../../../docs/README.md#source-ownership); no release follows from tests alone.
