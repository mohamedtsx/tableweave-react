import { expect, test } from "./fixtures.js";

const canvas = "/iframe.html?id=playground--workspace&viewMode=story";

test("one workspace combines query ownership, presets, sorting and selection", async ({ page }) => {
  await page.goto(canvas);
  const table = page.getByRole("grid", { name: "Project work" });
  const pager = page.getByRole("navigation", { name: "Table pages" });
  await expect(pager).toContainText("1–10 of 48");
  await page.getByText("State inspector", { exact: false }).click();
  await page.getByRole("combobox", { name: "Query updates" }).selectOption("reject");
  await page.getByRole("tab", { name: "Ready", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Last proposal Rejected" })).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await expect(page.getByRole("tab", { name: "All work" })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("combobox", { name: "Query updates" }).selectOption("accept");
  await page.getByRole("tab", { name: "Ready", exact: true }).click();
  await expect(pager).toContainText("1–10 of 16");
  await page.getByRole("button", { name: "Enable multi-sort" }).click();
  await page.getByRole("button", { name: "Sort", exact: true }).click();
  await page.getByRole("option", { name: "Effort", exact: true }).click();
  await page.getByRole("option", { name: "Descending", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(table.getByRole("columnheader", { name: /Effort/ })).toHaveAttribute("aria-sort", "descending");
  await page.getByRole("button", { name: "Select first eligible" }).click();
  await expect(page.getByRole("group", { name: "Bulk selection" })).toContainText("1 selected");
  await expect(table.getByRole("checkbox", { name: "Select all rows on this page" })).toBeChecked({ indeterminate: true });
  await page.getByRole("button", { name: "Reset playground" }).click();
  await expect(pager).toContainText("1–10 of 48");
  await expect(page.getByRole("group", { name: "Bulk selection" })).toHaveCount(0);
});

test("a preset taking ownership removes an incompatible builder rule", async ({ page }) => {
  await page.goto(canvas);
  await page.getByText("Preset filters", { exact: true }).filter({ visible: true }).click();
  const searchPreset = page.getByRole("checkbox", { name: "Search work" });
  await searchPreset.uncheck();
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("option", { name: "Work item", exact: true }).click();
  await page.getByRole("option", { name: "contains", exact: true }).click();
  await page.getByRole("textbox", { name: /value/i }).fill("design");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("of 4");
  await searchPreset.check();
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 48");
  await expect(page.getByRole("searchbox", { name: "Search work" })).toBeVisible();
  await page.getByText("State inspector", { exact: false }).click();
  const launcher = page.getByRole("combobox", { name: "Add filter rule" });
  await expect(launcher.locator("option")).toHaveCount(13);
  await launcher.selectOption("Number range");
  await expect(page.getByLabel("Accepted query")).toContainText('"operator": "between"');
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 32");
});

test("simulated server holds old page facts and replaces them only when released", async ({ page }) => {
  await page.goto(canvas);
  await page.getByRole("combobox", { name: "Data mode" }).selectOption("server");
  const table = page.getByRole("grid", { name: "Project work" });
  const pager = page.getByRole("navigation", { name: "Table pages" });
  await pager.getByRole("button", { name: "Next page" }).click();
  await expect(pager).toContainText("11–20 of 48");
  await page.getByRole("button", { name: "Hold a server page" }).click();
  await page.getByRole("searchbox", { name: "Search work" }).fill("design");
  await expect(table.getByRole("rowheader", { name: "TW-011" })).toBeVisible();
  await expect(table.getByRole("row", { name: "TW-011" }).getByRole("checkbox")).toBeDisabled();
  await expect(pager).toContainText("11–20 of 48");
  await page.getByText("State inspector", { exact: false }).click();
  await expect(page.getByLabel("Accepted query")).toContainText('"search": "design"');

  await page.getByText("Recovery & requests", { exact: true }).click();
  await page.getByRole("combobox", { name: "Table state" }).selectOption("obsolete-error");
  await page.getByRole("button", { name: "Retry update" }).click();
  await expect(pager).toContainText("1–4 of 4");
  await expect(table.getByRole("rowheader", { name: "TW-011" })).toHaveCount(0);
  await page.getByRole("combobox", { name: "Table state" }).selectOption("denied");
  await expect(page.getByRole("alert")).toContainText("No rows or page facts");
  await expect(table).toHaveCount(0);
  await page.getByRole("button", { name: "Restore table access" }).click();
  await expect(pager).toContainText("1–10 of 48");
});

test("one narrow workspace can localize the renderer or switch to native markup", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(canvas);
  const language = page.getByRole("combobox", { name: "Table language" });
  await language.selectOption("ar-EG");
  await expect(page.getByRole("button", { name: "عوامل التصفية", exact: true })).toBeVisible();
  expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBe(390);
  await language.selectOption("fr-FR");
  await expect(page.getByRole("button", { name: "Filters", exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Renderer" }).selectOption("headless");
  await expect(page.getByRole("table", { name: "Native project work" })).toBeVisible();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByRole("navigation", { name: "Native table pages" })).toContainText("Page 2 · 48 records");
});
