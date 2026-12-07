---
name: tableweave-package
description: Bootstrap the approved Tableweave workspace, manage pnpm dependencies and peers, compare renderer installability, or verify builds, ESM/CSS exports, declarations, and clean tarball consumers before release.
---

# Verify the consumer boundary

1. Read the current [task gate](../../../TASKS.md) and [architecture and setup plan](../../../docs/architecture.md). Confirm setup or the specific packaging work is authorized. Use the planned pnpm setup and verify the actual Node, pnpm and package versions. Prefer the checked-in manifest and lockfile once present, and the [pnpm documentation](https://pnpm.io/) for version-specific commands. Do not introduce a monorepo, patch, or override just because a vendor example uses one.
2. Check every package against its purpose: runtime, opt-in styled peer, app example, or repository tool. Keep the published root and its transitive imports free of styled dependencies and CSS; keep recipe-only libraries out of both entries. Update the lockfile with pnpm and verify a frozen install.
3. After the build, run `publint` and pack one artifact. Install that same tarball in two independent temporary consumers outside the workspace. Prove the root works without styled peers; prove the styled entry works with only the documented peers/CSS. Type-check both. Workspace links, root dev dependencies, and forced peer resolution must not mask missing dependencies.
4. For the renderer spike, pair packaged checks with the StrictMode, same-ID updates, visibility, mixed-selection and focus scenarios in [verification](../../../docs/verification.md). Record the tested versions, the smaller unpatched path, and any limits. Do not promote tentative names or support claims to public documentation before the evidence exists.

Packing and consumer checks do not authorize tagging or publication.
