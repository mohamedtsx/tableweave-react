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

test("date presets open in the fixture month and apply and clear their own shortcuts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(new Date("2027-01-15T12:00:00Z"));
  await page.goto(canvas);

  const pager = page.getByRole("navigation", { name: "Table pages" });
  const calendar = page.getByRole("dialog");
  await page.getByRole("button", { name: "Work window", exact: true }).click();
  await expect(calendar.getByRole("heading", { name: /November 2026/ })).toBeVisible();
  await calendar.getByRole("button", { name: "November 1–5", exact: true }).press("Enter");
  await expect(pager).toContainText("1–10 of 14");
  await expect(page.getByRole("button", { name: /^Work window:/ })).toBeFocused();

  await page.getByRole("button", { name: "Planned day", exact: true }).click();
  await expect(calendar.getByRole("heading", { name: /November 2026/ })).toBeVisible();
  await calendar.getByRole("button", { name: "November 3", exact: true }).click();
  await expect(pager).toContainText("1–3 of 3");

  await page.getByRole("button", { name: /^Planned day:/ }).click();
  await calendar.getByRole("button", { name: "Clear Planned day", exact: true }).click();
  await expect(pager).toContainText("1–10 of 14");
  await page.getByRole("button", { name: /^Work window:/ }).click();
  await calendar.getByRole("button", { name: "Clear Work window", exact: true }).click();
  await expect(pager).toContainText("1–10 of 48");
});

test("the bulk bar leaves toolbar controls accessible and only accepted filter changes clear rows selected", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(canvas);
  const table = page.getByRole("grid", { name: "Project work" });
  await page.getByText("State inspector", { exact: false }).click();
  await page.getByRole("button", { name: "Select first eligible" }).click();
  const bulk = page.getByRole("group", { name: "Bulk selection" });
  await expect(bulk).toContainText("1 selected");

  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  await page.getByRole("button", { name: "Layout", exact: true }).press("Enter");
  const back = page.getByRole("button", { name: "Back to Settings" });
  await expect(back).toBeFocused();
  await page.getByRole("checkbox", { name: "Keep cell text on one line" }).press("Space");
  await page.getByRole("checkbox", { name: "Show vertical lines" }).press("Space");
  await expect(table).toHaveAttribute("data-single-line", "true");
  await expect(table).toHaveAttribute("data-vertical-lines", "true");
  await back.press("Enter");
  await expect(page.getByRole("button", { name: "Layout", exact: true })).toBeFocused();
  await page.getByRole("button", { name: /Shown columns/ }).click();
  await page.getByRole("checkbox", { name: "Updated", exact: true }).press("Space");
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect(bulk).toContainText("1 selected");
  await expect(table.getByRole("row", { name: "TW-001" }).getByRole("gridcell", { name: /Nov 1, 2026.*11:59/ })).toBeVisible();
  await expect(table.getByRole("row", { name: "TW-002" }).getByRole("gridcell", { name: /Nov 2, 2026.*12:00/ })).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Region", exact: true }).click();
  await page.getByRole("option", { name: "North", exact: true }).click();
  const activeRegion = page.getByRole("button", { name: "Region: North", exact: true });
  const updates = page.getByRole("combobox", { name: "Query updates" });
  await expect(bulk).toHaveCount(0);
  await page.getByRole("button", { name: "Select first eligible" }).click();
  await updates.selectOption("reject");
  await activeRegion.click();
  await expect(page.getByRole("option", { name: "North", exact: true })).toHaveAttribute("aria-selected", "true");
  const clearPreset = page.getByRole("dialog", { name: "Region" }).getByRole("button", { name: "Clear selection" });
  await clearPreset.press("Enter");
  await expect(page.getByRole("option", { name: "North", exact: true })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Last proposal Rejected" })).toBeVisible();
  await expect(bulk).toContainText("1 selected");
  await updates.selectOption("accept");
  await activeRegion.click();
  await clearPreset.press("Enter");
  await expect(page.getByRole("button", { name: "Region", exact: true })).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 48");
  await expect(bulk).toHaveCount(0);
});
