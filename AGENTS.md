# Working on Tableweave

**Do not add or run tests by default.** Routine copy, documentation, and other low-risk changes may need no separate verification. If a change creates a meaningful regression risk or an explicit gate requires evidence, reuse the smallest relevant check; a one-off manual check may be enough. Add a permanent test only when existing coverage misses an important regression worth guarding against. Don't turn every acceptance criterion into a test, duplicate unit and E2E coverage, or run the full suite unless a required gate or a specific broader risk warrants it.

Read [PROJECT.md](PROJECT.md) and [TASKS.md](TASKS.md), then only the affected product and technical contracts via the [documentation index](docs/README.md). Do not infer approval to start setup, code, or publication from a planning note.

## Documentation-driven development

1. **Specify before coding.** Update the owning Markdown contract and its observable acceptance cases. Link the exact design state when visual behavior matters. Record unresolved choices instead of turning guesses into requirements.
2. **Approve a bounded slice.** In `TASKS.md`, record the user outcome, scope, prerequisites, and any required checks. Keep status there, not in every contract.
3. **Implement the smallest supported path.** Use public TanStack and HeroUI APIs and reuse working primitives when they reduce total maintenance, including adapters and tests. No vendor patches, copied legacy runtime, or second source of applied query state.
4. **Verify only when warranted.** Record any checks actually run and known gaps. Distinguish implementation, verification, design acceptance, and release approval. Update behavior docs with the change; verify runnable public examples before claiming they work.

Before setup, review the baseline product scope, architecture and package plan, behavior, design handoff, verification gates, and first slice. Reconcile conflicts with the owner; later code or legacy behavior must not silently override a decision. Document future work only to the level needed to guide it: no speculative API freezes, empty folders, or copied process trees.

## Where code belongs

Follow the [source layout](docs/architecture.md#source-layout). Put headless behavior in `src/table/`, styled feature code and its CSS in `src/heroui/features/<feature>/`, and reusable UI in `src/heroui/ui/`. Use short kebab-case filenames without redundant prefixes (`settings.tsx`, not `table-settings.tsx`). Add custom glyphs to the shared `Icon`; wire colocated CSS through `src/heroui/styles.css` without importing it from either JavaScript entry.

For consumer examples, follow the [feature-local usage guide](docs/usage.md). Preserve the app's existing routes, data ownership, and feature boundaries; keep table composition and adapters next to the feature. Use the public entries, not private imports or a new library API just to shorten application wiring. Gamila is the reference, not a runtime dependency or authorization to edit its checkout.

## Repository skills

Load the relevant skill by ID, or read its `SKILL.md` if your agent does not discover `.agents/skills/`. Each skill is a procedure; requirements and acceptance stay in their owning docs. Use vendor docs for the actual dependency version, not copied examples from another project.

| When working on | Skill |
| --- | --- |
| Specs, decision reconciliation, tasks, or local skills | [`tableweave-docs`](.agents/skills/tableweave-docs/SKILL.md) |
| Typed config, query transitions, filtering, TanStack sorting or pagination, or the app-owned server recipe | [`tableweave-feature-delivery`](.agents/skills/tableweave-feature-delivery/SKILL.md) |
| Reviewed design handoff, HeroUI components, table controls, or interaction accessibility | [`tableweave-styled-ui`](.agents/skills/tableweave-styled-ui/SKILL.md) |
| Approved bootstrap, pnpm dependencies, entry points, or clean packed consumers | [`tableweave-package`](.agents/skills/tableweave-package/SKILL.md) |
| Vitest, Playwright, axe, regression checks, or release evidence | [`tableweave-verification`](.agents/skills/tableweave-verification/SKILL.md) |
