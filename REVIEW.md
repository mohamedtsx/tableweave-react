# Owner review notes

Record dated review sessions when there is feedback, a decision, or an explicit acceptance. For each note, identify the affected state, the disposition, and a link to the owning contract. This is not the task ledger or evidence that implementation passed review.

## 2026-12-08 — Storybook review

- The owner rejected migrating the old examples into a catalog. Remove those stories and use one [playground workspace](docs/architecture.md#storybook-playground) where features and states can be combined around one live table.

## Rewrite planning decisions

- **Idea 1 — write less code.** Prefer maintained public APIs and shared controls when they reduce total maintenance. The published qnot comparison informed the decision to use one direct evaluator; see [architecture](docs/architecture.md#filter-evaluation-decision).
- **Idea 2 — use the prior design draft where useful.** Keep the five table regions, the builder visibility transitions, and the floating selection surface over A1 only. Keep multi-sort as a per-table opt-in using addition order and remove/re-add, not dedicated reordering controls. Cut grouped headers. See the [behavior contract](docs/behavior.md) and [design handoff](docs/design.md).
- **Idea 3 — documentation-driven development.** Finish the local baseline before setup; keep requirements, delivery status and evidence separate. See [workflow](AGENTS.md#documentation-driven-development).

## 2026-12-06 — Slice 2 review

- **Keep the public HeroUI Table.** The owner preferred retaining the component over substituting native markup because of a contrast finding. Fix or record contrast separately; retain the no-patch, no-selector-override constraint. See [renderer decision](docs/architecture.md#setup-and-renderer-gate).
- **Organize by feature.** The owner approved the Gamila-inspired [source layout](docs/architecture.md#source-layout) with short filenames, centralized icons, and colocated styles. Keep a single package and preserve its public imports.

## Slice 2 handoff

- The owner approved the delivered Settings and client paging increment, then requested that the outstanding sorting and recovery work finish before Slice 3. See [delivery status](TASKS.md).

## Slice 3 handoff

- The owner requested a HeroUI SearchField with the eligible fields listed within **Filter by**, not in a second popup, and asked to complete Slice 3. [Implementation evidence and visual differences](docs/evidence/slice-3-filters.md) are ready for review.

- **2026-12-07 — Stock styling over radius matching.** The owner rejected the Tabs-only corner fix and asked to remove styling overrides rather than add a theme. [The styled entry keeps HeroUI's component defaults](docs/design.md); consumer apps still own their themes.
