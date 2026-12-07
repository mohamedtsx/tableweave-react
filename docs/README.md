# Documentation index

Use the smallest relevant set of documents. The structure borrows from Gamila and legacy Tableweave, without their feature-specific process, code, or archive trees.

| Question | Owner |
| --- | --- |
| What is in v1? | [Product scope](../product/scope.md) |
| What can be started, and what blocks it? | [Tasks](../TASKS.md) |
| How do we work before and during a slice? | [Contributor workflow](../AGENTS.md) and [task-specific skills](../AGENTS.md#repository-skills) |
| Where should code go, and how do package and state ownership work? | [Source layout](architecture.md#source-layout) and [architecture](architecture.md) |
| How should an app organize a styled table inside a feature? | [Consumer usage](usage.md) |
| What should happen when someone uses the toolkit? | [Behavior contract](behavior.md) |
| How does an app own server-paged results? | [Server recipe](server-recipe.md) |
| Which design states should the implementer match? | [Design handoff](design.md) |
| What will we test or verify before release? | [Verification and release](verification.md) |
| What did the owner decide during review? | [Review notes](../REVIEW.md) |

## Source ownership

- Explicit owner decisions govern scope. Preserve product intent in the [Notion PRD](https://app.notion.com/p/42e61b5e626481d28418cf4774994d13) and its maintained local [scope](../product/scope.md). When a decision changes, reconcile both instead of quietly maintaining competing rules.
- The local architecture and behavior contracts are the implementation handoff for this repository, based on the [Notion HLD](https://app.notion.com/p/42e61b5e6264817c91abe8585c8f9280) and [LLD](https://app.notion.com/p/42e61b5e626481b8b37ec137da688f1d). Keep Notion summaries and the repo consistent; maintain detailed implementation checks next to the work.
- The [reviewed design](design.md) owns visuals for retained states. Its annotations are short handoff notes, not a second behavior specification. The [reviewed feature tree](https://app.notion.com/p/42e61b5e6264807586efe63d8282831e) supplies behavior only where consistent with rewrite decisions. Legacy docs and code are historical references, not parity requirements.
- Verification evidence is factual and revision-specific. Add `docs/evidence/` when the first check produces a receipt worth keeping. Keep decision rationale in its owning doc until a separate decision record would make it easier to find. No empty directories or future-facing release artifacts are required now.
