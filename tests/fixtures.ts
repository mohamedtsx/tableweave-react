import AxeBuilder from "@axe-core/playwright";
import { test as base } from "@playwright/test";

export const test = base.extend<{ axe: AxeBuilder }>({
  axe: async ({ page }, use) => {
    await use(new AxeBuilder({ page }).include("main"));
  },
});

export { expect } from "@playwright/test";
