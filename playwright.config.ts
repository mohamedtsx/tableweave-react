import { defineConfig } from "@playwright/test";

const runningURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = runningURL ?? "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, viewport: { width: 1120, height: 640 } },
  webServer: runningURL ? undefined : { command: "pnpm dev --host 127.0.0.1 --port 4173 --strictPort", url: baseURL },
});
