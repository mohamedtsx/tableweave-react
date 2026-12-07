---
name: tableweave-feature-delivery
description: Plan or deliver an approved Tableweave feature or behavior fix involving typed configuration, accepted query state, filter rules or presets, TanStack Table, pagination, selection, or the app-owned server recipe.
---

# Deliver a small, requirement-backed slice

1. Read the active [slice](../../../TASKS.md), affected [behavior](../../../docs/behavior.md), and [package and state boundaries](../../../docs/architecture.md#package-and-state-boundaries). State the observable user outcome and the failure case before editing. If the scope is not approved or the expected outcome is unresolved, keep the work in planning.
2. Trace an input through intent validation, the accepted query transition, the row model or app request, and visible results. Mark what is transient UI state and what the app owns. For defects, locate the first boundary that differs from the contract; don't add mirrored state or another request to hide it.
3. Check public APIs against the actual TanStack Table version. Reuse its row model rather than adding a parallel sorting or pagination engine. Keep the direct evaluator and one composed filter predicate. For async work, verify cancellation or rejection of stale results at the relevant owner; never filter or sort a supplied server page locally.
4. Implement one meaningful path end to end before extending a rule family or adding another mode. Keep the public surface small and use the playground as a consumer, not a privileged import path. For the server recipe, keep TanStack Query, Valibot, and provider-specific policy in the app example.
5. Check the outcome and the boundary most likely to regress, then update the owning contract and [task handoff](../../../TASKS.md). Use [styled UI](../tableweave-styled-ui/SKILL.md) for visible changes and [verification](../tableweave-verification/SKILL.md) to select tests.
