import { defineConfig } from "@playwright/test";

const runningURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = runningURL ?? "http://127.0.0.1:4173/tableweave/";

export default defineConfig({
  testDir: "./tests",
  expect: { timeout: 10_000 },
  use: { baseURL, viewport: { width: 1120, height: 640 } },
  webServer: runningURL ? undefined : {
    command: "pnpm exec vite preview --base /tableweave/ --outDir storybook-static --host 127.0.0.1 --port 4173 --strictPort",
    url: new URL("index.json", baseURL).href,
  },
});
