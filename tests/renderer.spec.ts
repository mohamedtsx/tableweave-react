import { expect, test } from "./fixtures.js";

test.use({ reducedMotion: "reduce" });

test("Preset tabs update one results panel only after the query accepts the option", async ({ page, axe }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/filters.html");
  const tabs = page.getByRole("tablist", { name: "Status" });
  const all = tabs.getByRole("tab", { name: "All" });
  const ready = tabs.getByRole("tab", { name: "Ready" });
  const archived = tabs.getByRole("tab", { name: "Archived" });
  const panel = page.getByRole("tabpanel", { name: "Filter playground" });
  const grid = panel.getByRole("grid");
  await expect(all).toHaveAttribute("aria-selected", "true");
  await expect(panel).toHaveAttribute("id", /.+/);
  await expect(all).toHaveAttribute("aria-controls", (await panel.getAttribute("id"))!);
  const originalGrid = await grid.elementHandle();
  await all.focus();
  await page.keyboard.press("ArrowRight");
  await expect(ready).toBeFocused();
  await expect(all).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(ready).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("of 3");

  const accept = page.getByRole("checkbox", { name: "Accept proposed query changes" });
  await accept.uncheck();
  await archived.click();
  await expect(ready).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("of 3");
  await accept.check();
  await archived.click();
  await expect(archived).toHaveAttribute("aria-selected", "true");
  await expect(grid).toContainText("Research brief");
  expect(await originalGrid?.evaluate((element) => element.isConnected)).toBe(true);
  const { violations } = await axe.include('[role="tablist"], [role="tabpanel"]').analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
});

test("Project Work preserves row selection through Settings and pagination", async ({ page, axe }, info) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");

  const table = page.getByRole("grid", { name: "Project Work" });
  const status = table.getByRole("columnheader", { name: "Status" });
  const firstRow = table.getByRole("row").filter({ hasText: "TW-001" });
  const secondRow = table.getByRole("row").filter({ hasText: "TW-002" });
  const first = firstRow.getByRole("checkbox");
  const all = table.getByRole("checkbox", { name: "Select all rows on this page" });
  const allControl = table.getByRole("columnheader", { name: "Select all rows on this page" }).locator("label");
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  const pages = page.getByRole("navigation", { name: "Table pages" });
  const selection = page.getByRole("group", { name: "Bulk selection" });
  await expect(status).toBeVisible();
  await page.screenshot({ path: info.outputPath("project-work.png") });

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Filters", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Sort", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(settings).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(firstRow).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(secondRow).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(firstRow).toBeFocused();
  await page.keyboard.press("Space");
  await expect(firstRow.getByRole("checkbox")).toBeChecked();
  await expect(all).toBeChecked({ indeterminate: true });

  await page.getByRole("button", { name: "Replace first row" }).click();
  await expect(firstRow.getByText("Design review updated", { exact: true })).toBeVisible();
  await expect(firstRow.getByRole("checkbox", { name: /Select Design review updated/ })).toBeChecked();

  const panel = page.getByRole("dialog", { name: "Settings" });
  const visibility = page.getByRole("dialog", { name: "Shown columns" });
  const limit = page.getByRole("dialog", { name: "Load limit" });
  const back = page.getByRole("button", { name: "Back to Settings" });
  await settings.press("Enter");
  await panel.getByRole("button", { name: "Shown columns 4" }).press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await expect(panel).toHaveCount(0);
  await expect(back).toBeFocused();
  const required = visibility.getByRole("checkbox", { name: "Reference · Required" });
  await expect(required).toBeDisabled();
  await expect(required).toBeChecked();
  const statusVisibility = visibility.getByRole("checkbox", { name: "Status" });
  await expect(statusVisibility).toBeChecked();
  await statusVisibility.press("Space");
  await expect(statusVisibility).not.toBeChecked();
  await back.press("Enter");
  await expect(visibility).toHaveCount(0);
  const shownColumns = panel.getByRole("button", { name: "Shown columns 3" });
  await expect(shownColumns).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(settings).toBeFocused();
  await expect(status).toHaveCount(0);

  await settings.press("Enter");
  await shownColumns.press("Enter");
  await statusVisibility.press("Space");
  await page.keyboard.press("Escape");
  await expect(visibility).toBeHidden();
  await expect(settings).toBeFocused();
  await expect(status).toBeVisible();
  await expect(first).toBeChecked();

  await expect(pages.getByText("1–10 of 128")).toBeVisible();
  await pages.getByRole("button", { name: "Next page" }).click();
  await expect(pages.getByText("11–20 of 128")).toBeVisible();
  await expect(firstRow).toHaveCount(0);
  await expect(all).not.toBeChecked();
  const ineligibleRow = table.getByRole("row").filter({ hasText: "TW-012" });
  const ineligible = ineligibleRow.getByRole("checkbox");
  await expect(ineligible).toBeDisabled();
  await ineligibleRow.press("Space");
  await expect(ineligible).not.toBeChecked();

  await allControl.click();
  await expect(all).toBeChecked();
  await expect(ineligible).not.toBeChecked();
  await expect(selection).toContainText("10 selected");
  await allControl.click();
  await expect(all).not.toBeChecked();
  await expect(selection).toContainText("1 selected");
  await allControl.click();

  await settings.click();
  await panel.getByRole("button", { name: "Load limit 10" }).click();
  const currentLimit = limit.getByRole("radio", { name: "10", exact: true });
  await expect(currentLimit).toBeChecked();
  await currentLimit.press("ArrowDown");
  await expect(limit.getByRole("radio", { name: "25", exact: true })).toBeChecked();
  await back.click();
  await expect(panel.getByRole("button", { name: "Load limit 25" })).toBeFocused();
  await panel.getByRole("button", { name: "Close Settings" }).click();
  await expect(pages.getByText("1–25 of 128")).toBeVisible();
  await expect(pages.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await expect(first).toBeChecked();
  await expect(selection).toContainText("10 selected");
  const { violations } = await axe.analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  expect(errors).toEqual([]);
});

test("Inventory details restore focus after updating or removing a record", async ({ page, axe }) => {
  await page.goto("/inventory.html");
  const trigger = page.getByRole("button", { name: "Details for Packing tape" });
  const panel = page.getByRole("dialog", { name: "Packing tape" });
  await page.getByRole("button", { name: "Simulate refresh failure" }).focus();
  await page.keyboard.press("Tab");
  const cells = page.getByRole("row", { name: "INV-101" }).locator(":scope > td");
  for (let i = 0, count = await cells.count(); i < count; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(panel.getByRole("button", { name: "Close details" })).toBeFocused();

  await panel.getByRole("button", { name: "Add one unit" }).click();
  await expect(panel.getByText("125", { exact: true })).toBeVisible();
  const { violations } = await axe.include('[role="dialog"]').analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.press("Enter");
  await panel.getByRole("button", { name: "Remove demo record" }).click();
  await expect(trigger).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Inventory", exact: true })).toBeFocused();
});
