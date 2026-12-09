# Owner review notes

Record dated review sessions when there is feedback, a decision, or an explicit acceptance. For each note, identify the affected state, the disposition, and a link to the owning contract. This is not the task ledger or evidence that implementation passed review.

## 2026-12-09 — Consumer integration feedback

- In the [consumer's admin table trial](https://app.notion.com/p/43061b5e626480a3be09e156d8c5b607), installation and type-checking reportedly worked and the proposed tree was clear. The developer rated the output 4/10. The maintainer clarified that he had already explored the [Storybook playground](docs/architecture.md#storybook-playground) and expected to be offered those capabilities, not to have to know what to ask for. The [interview picker](.agents/skills/tableweave-integrate/references/interview.md#make-optional-features-visible) uses the playground and reviewed feature tree as an inventory, then offers choices that fit the consumer app and installed version. Keep multi-select for independent choices, the included/deferred/unavailable summary, and exact-tree approval.
- The proposed tree added test files and the developer flagged verification time. Prefer [focused checks without new test files](.agents/skills/tableweave-integrate/references/integration.md#choose-focused-evidence) over imposing a test folder; follow the consumer's conventions when a regression test is required or chosen.

## 2026-12-08 — Storybook review

- The owner rejected migrating the old examples into a catalog. Remove those stories and use one [playground workspace](docs/architecture.md#storybook-playground) where features and states can be combined around one live table.

## Rewrite planning decisions

- **Idea 1 — write less code.** Prefer maintained public APIs and shared controls when they reduce total maintenance. The published qnot comparison informed the decision to use one direct evaluator; see [architecture](docs/architecture.md#filter-evaluation-decision).
- **Idea 2 — use the prior design draft where useful.** Keep the five table regions, the builder visibility transitions, and the floating selection surface over A1 only. Keep multi-sort as a per-table opt-in using addition order and remove/re-add, not dedicated reordering controls. Cut grouped headers. See the [behavior contract](docs/behavior.md) and [design handoff](docs/design.md).
- **Idea 3 — documentation-driven development.** Finish the local baseline before setup; keep requirements, delivery status and evidence separate. See [workflow](AGENTS.md#documentation-driven-development).

## 2026-12-06 — Slice 2 review

- **Keep the public HeroUI Table.** The owner preferred retaining the component over substituting native markup because of a contrast finding. Fix or record contrast separately; retain the no-patch, no-selector-override constraint. See [renderer decision](docs/architecture.md#setup-and-renderer-gate).
- **Organize by feature.** The owner approved the feature-based [source layout](docs/architecture.md#source-layout) with short filenames, centralized icons, and colocated styles. Keep a single package and preserve its public imports.

## Slice 2 handoff

- The owner approved the delivered Settings and client paging increment, then requested that the outstanding sorting and recovery work finish before Slice 3. See [delivery status](TASKS.md).

## Slice 3 handoff

- The owner requested a HeroUI SearchField with the eligible fields listed within **Filter by**, not in a second popup, and asked to complete Slice 3. [Implementation evidence and visual differences](docs/evidence/slice-3-filters.md) are ready for review.

- **2026-12-07 — Stock styling over radius matching.** The owner rejected the Tabs-only corner fix and asked to remove styling overrides rather than add a theme. [The styled entry keeps HeroUI's component defaults](docs/design.md); consumer apps still own their themes.
