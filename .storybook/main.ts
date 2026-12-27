import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

const publicCss = fileURLToPath(new URL("../src/heroui/styles.css", import.meta.url));

const config: StorybookConfig = {
  framework: { name: "@storybook/react-vite", options: { strictMode: true } },
  stories: ["../stories/playground/playground.stories.tsx", "../stories/playground/start-here.mdx", "../stories/playground/arabic.stories.tsx"],
  addons: ["@storybook/addon-docs"],
  // Controls describe the example's configuration, not its private component props.
  typescript: { reactDocgen: false },
  viteFinal(config) {
    return mergeConfig(config, {
      resolve: { tsconfigPaths: true, alias: { "tableweave/heroui.css": publicCss } },
      // Build output (especially generated HTML) must not reload open canvases.
      server: { watch: { ignored: ["**/storybook-static/**", "**/dist/**", "**/test-results/**", "**/playwright-report/**"] } },
      plugins: [tailwindcss()],
    });
  },
};

export default config;
