# Contributing to Tableweave

Thank you for helping improve Tableweave. Open a GitHub issue before starting a new feature, public API change, or major refactor so we can agree on scope. Small fixes and documentation corrections can go straight to a focused pull request.

## Develop locally

1. Fork the repository and branch from `main`. Use Node 22.12+ on the Node 22 line or Node 24+, and pnpm 10.13.1.
2. Run `pnpm install --frozen-lockfile` and `pnpm storybook`. See the [Storybook playground](README.md#explore-storybook). Keep the workspace and its fixtures in `stories/playground/`, not in the library source.
3. Follow [AGENTS.md](AGENTS.md) and the [documentation index](docs/README.md) for source ownership. Keep app-specific routing, data and authorization out of the library. Avoid vendor patches.
4. Run the checks relevant to the change. `pnpm typecheck` checks source and playground; `pnpm check:package` builds and lints the package; `pnpm build-storybook` checks the static workspace. For the playground browser journeys, run `pnpm exec playwright install chromium` once, then `pnpm check:renderer`. Playwright starts and targets Storybook automatically.

Include the problem, observable result, and checks actually run in the pull request. Use synthetic records in reproductions and screenshots. By contributing, you agree that your contribution is licensed under the project's [MIT license](LICENSE); preserve any compatible third-party notices.

Keep discussion respectful and focused on the work. Use the [private reporting policy](SECURITY.md) for vulnerabilities, never a public issue.
