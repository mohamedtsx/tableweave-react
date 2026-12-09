# Final integration plan template

Fill this in and show it in chat before asking for approval. Use the developer's terms. Account for every requested or selected feature and every explicit opt-out. Distinguish the developer's choices from existing app behavior and proposed defaults. An unanswered question is not a yes: return to the interview if a choice would materially change behavior, access, or scope. Don't show placeholders in the final plan; use “None” when a section doesn't apply.

Use concrete outcomes rather than feature labels alone: “Status tabs open on All. Selecting Active shows only active records and returns to page 1” is more useful than “Tabs enabled.” Describe any built-in behavior users will see if it matters to their decision. Keep the plan short and name the same features in behavior, file roles, and checks so they can be compared later.

````markdown
## Tableweave plan: [screen or feature] — revision [number]

**Goal:** [Who needs to do what, on which screen; new table or replacement.]
**Setup:** [Installed Tableweave version and renderer; complete client dataset or server pages.]

### What users will get

**Columns in initial order:** [Field names with display format and any approved initially hidden columns. For compound cells, name the parts, fallbacks, and raw fields used by search or sort.]
**Presentation:** [App theme and locale to reuse; any requested keyboard, narrow-screen, or RTL behavior.]

| Included | What users will see or do | Decision source / owner |
| --- | --- | --- |
| [Chosen feature] | [Starting state, supported inputs or actions, and observable result] | [Developer choice, existing app behavior, or proposed default; who owns data/actions if relevant] |

- **Off/deferred:** [Declined or deferred options and explicit “do not add” requests.]
- **Unavailable:** [Relevant gaps in the installed package or app, why, and any agreed alternative. No silent substitutions.]

### Data and access

[Existing route or screen, data source and stable row key; who may see which records, fields, and actions; who owns the accepted query, recovery, and any approved writes. For a record sheet, name its owner, data source, allowed actions, and agreed open/edit/cancel/close behavior. State whether local development data or an approved fixture will be used. For server pages, state which operations the service supports and what happens on access loss.]

### Exact file tree

[Name the app or repository root. Show a fenced, nested directory tree grouped by directory or package. Verify existing paths in the target app and propose new paths only for agreed work, following the app's conventions.]

### Verification and rollback

- **Checks:** [Smallest relevant exact commands with working directory, or manual steps with expected results and a meaningful edge case when warranted. Name the risk each covers, or say why no check is needed.]
- **Side effects:** [Any generation, writes, or other side effects from implementation or checks. Include generated files in the tree; state “No new test files” by default.]
- **Rollback:** [How to restore the existing UI or remove the change without touching unrelated work or data.]
````

Label each changed file `[create]`, `[modify]`, or `[delete]` with a one-line purpose. Use `[keep]` for important existing files or directories that stay untouched. Each changed path must support an included outcome or an agreed check. Include style, locale, server, docs, test, and generated files only when affected; list exact paths, not globs or “as needed” entries. Name the tool that updates generated files. Follow the [focused verification guidance](integration.md#choose-focused-evidence). If scope changes, show what changed and present the complete revised plan for approval. Keep the approved revision in chat as the reference for implementation, not as a file in the consumer app.
