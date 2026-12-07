import { defineConfig } from "@playwright/test";

const runningURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = runningURL ?? "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  // The first canvas lazily loads the Storybook preview and its component modules.
  expect: { timeout: 10_000 },
  use: { baseURL, viewport: { width: 1120, height: 640 } },
  webServer: runningURL ? undefined : {
    command: "pnpm storybook --host 127.0.0.1 --port 4173 --exact-port --ci",
    url: `${baseURL}/index.json`,
  },
});
