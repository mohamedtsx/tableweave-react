# Verification and release

This is an acceptance plan, not a test report. See [Slice 1 evidence](evidence/slice-1.md) for checks already run. First decide whether the change needs any verification at all, following the [project testing rule](../AGENTS.md). A low-risk change can need none. The table lists evidence for relevant delivery and release gates, not checks to run on every edit or a mandate to automate every listed scenario.

| Layer | Required evidence |
| --- | --- |
| Pure behavior (Vitest) | Table-driven operator/operand fixtures, missing/empty/invalid values, zero and false, custom inverses, stable duplicate IDs, neutral presets, half-open DST days and relative dates, query/page/selection transitions, and ordered sorting with tied primary values. |
| Browser (Playwright) | Distinct editor and toolbar journeys: first-rule acceptance and cancellation, hidden-but-active builder, Clear and last-rule removal, nested overlays with keyboard/focus return, single and multi-sort, visibility, mixed selection, drawer, narrow view, and error/empty states. Exercise real React StrictMode and same-ID row replacement in slice 1. |
| Public Storybook | Serve `storybook-static/` under a subpath. Verify the manager and standalone canvas, Controls and workspace reset, shareable guide scenarios, narrow RTL keyboard and focus, and contrast. Review the built files for unintended private content before deployment. |
| Accessibility | Shared axe fixture for representative table controls and opened editor/details surfaces. Explicitly test names, active/expanded state, keyboard use, sort order announcement, focus return, and tab order around floating selection. An axe pass does not replace those checks. |
| Design | Compare browser screenshots of retained states to the [Figma replica target](design.md) at matching desktop viewport, theme, direction, data and interaction state. Check that HeroUI component styling remains unmodified. Record mismatches for review and verify narrow behavior separately. A passing automated suite is not visual acceptance. |
| Packed consumers | Build and run `publint`, then install the same tarball in two clean consumers outside the workspace. Verify headless with no styled deps or CSS imports, styled with documented peers and styles, and both with type checking. Reject any path requiring a patch. |
| Server example | Exercise real app-owned validation and page facts, ordered sorting of tied rows across page boundaries, late requests, old rows during refresh, refresh failure, fresh empty results, page shrink, and scope changes. Compare key client and server semantics. |

Before marking a slice verified, record commands/scenarios that actually ran, the version or revision tested, outcomes and gaps, and links to meaningful evidence. Keep receipts short. Before publication, validate installed quickstarts, a second dataset, package name/license and the release gates in [v1 scope](../product/scope.md). Publication always needs separate approval.

## Publish the Storybook from develop

After approval and merge, dispatch the **CI** workflow on `develop` (`gh workflow run ci.yml --ref develop`). The manual run publishes its verified `storybook-static/` artifact to GitHub Pages. PRs, ordinary pushes, and dispatches from other branches cannot publish. Confirm the deployment succeeded and open the public workspace and a guide scenario. This does not publish an npm package or GitHub release.

## 0.1.0 public preview

The owner approved a separate MIT-licensed preview for trial and contributions. It is not the supported release in the v1 scope. Disclose open desktop visual differences, the unverified real-app pilot, and the preview API support limits. Do not claim exact visual parity, production readiness, or compatibility beyond tested versions.

- Publish from the new `mohamedtsx/tableweave-react` repository; do not alter the archived implementation. Provide runnable quickstarts, contribution and private vulnerability reporting instructions, issue/PR templates, and read-only PR checks.
- Build and lint the package, verify its tarball (including licenses and public entries), then type-check and smoke-test both quickstarts from that same tarball with frozen peers. Run the existing Chromium renderer, server and locale coverage on this candidate. Review paths and contents for anything not intended for public sharing.
- Use GitHub tag `v0.1.0` and the approved `tableweave@0.1.0` npm name. Mark the GitHub release as a prerelease and use npm's `preview` tag; verify the npm version/integrity after publishing. Use the checked tarball for both channels, and do not present the npm installation as available until it is verified.
