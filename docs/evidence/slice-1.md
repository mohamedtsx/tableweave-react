# Slice 1 evidence — 2026-12-06

Scope: local Slice 1 working tree based on `ca4f561`, synthetic Project Work data, Linux and Chromium. Tested with Node 24.22.0, pnpm 10.13.1, React/React DOM 19.3.1, TanStack Table 8.21.3, HeroUI React/styles 3.2.8, Tailwind CSS 4.3.5, Vite 8.4.1, TypeScript 6.0.3, Playwright 1.65.2 and axe integration 4.14.1. These are tested versions, not a support matrix.

## Renderer decision

The public HeroUI Table was exercised without patches in StrictMode. Arrow-key focus, selection, same-ID row replacement, and hide/show worked, but axe flagged contrast on the stock column headers and success chips over selected rows. The native candidate with stock HeroUI controls passed the focused checks. The Slice 1 tarball used the native renderer; the [Slice 2 owner review](slice-2-settings-pagination.md#heroui-renderer-review) restored the public HeroUI Table.

## Required checks

- **Passed:** `pnpm install --frozen-lockfile`, `pnpm typecheck`, and `pnpm check:package` (`tsc` build and `publint`).
- **Passed:** `pnpm check:renderer`, one Chromium journey against the StrictMode playground. Verified keyboard focus, mixed and select-all states, same-ID row replacement, and column removal/restoration without losing selection or focus. The scoped axe scan returned no violations; this is not a general accessibility audit.
- **Passed:** one private `tableweave@0.0.0` tarball installed in two independent Vite apps outside the workspace, with no source aliases or vendor patches. Both apps resolved declarations, built for production, and rendered in Chromium. The headless app had no HeroUI, Tailwind, or React Aria dependencies, emitted no CSS and imported the root in Node. The styled app loaded stock HeroUI styles and `tableweave/heroui.css` with its documented peers.

The playground shows only the foundation. Compared with the [Figma table specimen](https://www.figma.com/design/H3EgjX6ZX63lwAxFCudqlh/Tableweave?node-id=85-7594), it uses the header/body spacing and status chip reference but has demo-only controls, a selection column, and automatic column widths. Full visual acceptance, the product toolbar and filter builder, pagination, and the app-owned server example are later gates. No publication or broad test suite was run.
