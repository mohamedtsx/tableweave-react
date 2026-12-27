import { expect, test } from "./fixtures.js";
import type { Page } from "@playwright/test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { deserializeBuilder, serializeBuilder, useTableweave } from "tableweave";
import type { TableweavePreferences } from "tableweave";
import { DataTable } from "tableweave/heroui";

const manager = "?path=/story/playground--workspace";
const canvas = "iframe.html?id=playground--workspace&viewMode=story";
const preview = (page: Page) => page.frameLocator("#storybook-preview-iframe");
const control = (page: Page, name: string) => page.locator(`#control-${name}`);

test("late search acceptance preserves newer typing but an external reset cancels it", async ({ page }) => {
  const { build } = await import("vite");
  const result = await build({
    configFile: false, logLevel: "error", resolve: { tsconfigPaths: true },
    build: { write: false, rollupOptions: { input: "tests/controlled-search.tsx", output: { format: "iife" } } },
  });
  if (!("output" in result)) throw new Error("Expected a single browser bundle");
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  await page.addScriptTag({ content: result.output[0].code });
  const input = page.getByRole("searchbox", { name: "Search" });
  const proposals = page.locator("output");
  await input.fill(" ca ");
  await input.press("Enter");
  await expect(proposals).toHaveText("ca");
  await input.fill("cairo");
  await page.clock.runFor(200);
  await page.getByText("Accept first").click();
  await expect(input).toHaveValue("cairo");
  await page.clock.runFor(150);
  await expect(proposals).toHaveText("ca,cairo");
  await input.fill("cairo city");
  await page.getByText("Reset", { exact: true }).click();
  await expect(input).toHaveValue("");
  await page.clock.runFor(700);
  await expect(proposals).toHaveText("ca,cairo");
});

test("stored builder separates duplicate rule identities and rejects invalid links", () => {
  const empty = { fieldId: "category", operator: "empty" };
  const query = { join: "any", rules: [
    { ...empty, id: "a" }, { ...empty, id: "b" },
    { id: "c", fieldId: "score", operator: "custom", value: { bounds: [0, null], active: false } },
  ] } as const;
  const stored = serializeBuilder(query);
  expect(stored.rules.slice(0, 2)).toStrictEqual([empty, empty]);
  expect(deserializeBuilder(JSON.parse(JSON.stringify(stored)))).toStrictEqual(query);
  expect(deserializeBuilder(stored, { validateRule: rule => rule.fieldId === "category" })).toBeUndefined();
  for (const ids of [undefined, ["a"], ["a", " ", "c"], ["a", "a", "c"]]) {
    expect(deserializeBuilder({ ...stored, ids })).toBeUndefined();
  }
  for (const rule of [null, {}, { ...empty, id: "other" }, { ...empty, value: [Infinity] }]) {
    expect(deserializeBuilder({ join: "all", ids: ["a"], rules: [rule] })).toBeUndefined();
  }
});

test("server HTML keeps the required column and restores only optional columns from preferences", async ({ page }) => {
  const rows = [{ id: "A1", language: "French" }];
  function Articles({ restore }: { restore: boolean }) {
    const table = useTableweave({ rows, initialColumnVisibility: { id: false, language: false },
      preferences: restore ? { columnVisibility: { id: false, language: true } } : undefined, columns: [
      { id: "id", header: "Reference", accessor: row => row.id },
      { id: "language", header: "Language", accessor: row => row.language },
    ] });
    return createElement(DataTable<typeof rows[number]>, { table, label: "Articles" });
  }
  await page.setContent(renderToString(createElement(Articles, { restore: false })));
  await expect(page.getByRole("columnheader")).toHaveText(["Reference"]);
  await expect(page.locator("tbody td")).toHaveText(["A1"]);
  await page.setContent(renderToString(createElement(Articles, { restore: true })));
  await expect(page.getByRole("columnheader")).toHaveText(["Reference", "Language"]);
  await expect(page.locator("tbody td")).toHaveText(["A1", "French"]);
});

test("first paint honors saved Gallery and shields only width-dependent results before measurement", async ({ page }) => {
  function Items({ layout }: { layout: TableweavePreferences["layout"] }) {
    const rows = [{ id: "A1" }];
    const table = useTableweave({
      rows, preferences: { layout }, initialPageSize: 10,
      columns: [{ id: "id", header: "Reference", accessor: row => row.id }],
    });
    return createElement(DataTable<typeof rows[number]>, {
      table, label: "Items", showSettings: true,
      gallery: { renderCard: ({ row }) => createElement("article", null, row.id) },
    });
  }
  const render = (layout?: TableweavePreferences["layout"]) => renderToString(createElement(Items, { layout }));
  await page.setContent(`<main style="width:390px">${render({ desktop: "gallery" })}${render()}${render({ mobile: "table" })}</main>`);
  await page.addStyleTag({ path: "src/heroui/table/grid.css" });
  const [saved, auto, fixed] = await page.getByRole("region").all();
  await expect(saved.getByRole("article")).toHaveText("A1");
  await expect(saved.locator("table")).toHaveCount(0);
  await expect(auto.locator("table")).toBeHidden();
  await expect(auto.locator(".tw-table-footer")).toBeHidden();
  await expect(auto.getByRole("button", { name: "Settings" })).toBeVisible();
  await expect(fixed.locator("table")).toBeVisible();
  await page.locator("main").evaluate(element => { element.style.width = "800px"; });
  await expect(auto.locator("table")).toBeVisible();
  await expect(auto.locator(".tw-table-footer")).toBeVisible();
});

test("the public manager opens its guide and reproduces a shared scenario", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  await page.goto(manager);
  const view = preview(page);
  await expect(view.getByRole("grid", { name: "Project work" })).toBeVisible();
  await expect(page.getByText("1. Start with the table", { exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "resetArgs", exact: true })).toHaveCount(0);
  await expect(page.getByText("Add 20 stories", { exact: true })).toHaveCount(0);
  await page.getByText("Start here", { exact: true }).click();
  await view.getByRole("link", { name: "Retained results", exact: true }).click();
  await expect(page).toHaveURL(/\/\?path=\/story\/playground--workspace&args=mode:server;recovery:obsolete$/);
  await page.reload();
  const pager = view.getByRole("navigation", { name: "Table pages" });
  await expect(view.getByRole("rowheader", { name: "TW-001" })).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await expect(pager.getByRole("button", { name: "Next page" })).toBeDisabled();
  await view.getByRole("button", { name: "Reset playground" }).click();
  await expect(control(page, "mode")).toHaveValue("Client data");
  await expect(pager.getByRole("button", { name: "Next page" })).toBeEnabled();
  expect(failures).toEqual([]);
});

test("one workspace combines query ownership, presets, sorting and selection", async ({ page }) => {
  await page.goto(manager);
  const view = preview(page);
  const table = view.getByRole("grid", { name: "Project work" });
  const pager = view.getByRole("navigation", { name: "Table pages" });
  await expect(pager).toContainText("1–10 of 48");
  await view.getByText("State inspector", { exact: true }).click();
  await control(page, "policy").selectOption({ label: "App rejects changes" });
  await view.getByRole("tab", { name: "Ready", exact: true }).click();
  await expect(view.getByRole("heading", { name: "Last proposal Rejected" })).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await expect(view.getByRole("tab", { name: "All work" })).toHaveAttribute("aria-selected", "true");

  await control(page, "policy").selectOption({ label: "App accepts changes" });
  await view.getByRole("tab", { name: "Ready", exact: true }).click();
  await expect(pager).toContainText("1–10 of 16");
  await control(page, "sort").selectOption({ label: "Multiple columns" });
  await view.getByRole("button", { name: "Sort", exact: true }).click();
  await view.getByRole("option", { name: "Effort", exact: true }).click();
  await view.getByRole("option", { name: "Descending", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(view.getByRole("button", { name: "Sort, 1 applied" })).toBeFocused();
  await expect(table.getByRole("columnheader", { name: /Effort/ })).toHaveAttribute("aria-sort", "descending");
  await table.getByRole("row", { name: "TW-001" }).getByRole("checkbox").press("Space");
  await expect(view.getByRole("group", { name: "Bulk selection" })).toContainText("1 selected");
  await control(page, "renderer").selectOption({ label: "Native HTML" });
  const native = view.getByRole("table", { name: "Native project work" });
  await expect(native.getByRole("checkbox", { checked: true })).toHaveCount(1);
  await expect(view.getByRole("navigation", { name: "Native table pages" })).toContainText("Page 1 · 16 records");
  await control(page, "renderer").selectOption({ label: "HeroUI" });
  await expect(table.getByRole("checkbox", { name: "Select all rows on this page" })).toBeChecked({ indeterminate: true });
  await view.getByRole("button", { name: "Reset playground" }).click();
  await expect(pager).toContainText("1–10 of 48");
  await expect(view.getByRole("group", { name: "Bulk selection" })).toHaveCount(0);
  await expect(control(page, "sort")).toHaveValue("Single column");
});

test("grid announcements include selections from earlier pages", async ({ page }) => {
  await page.goto(canvas);
  // The page checkbox is local, but the grid's live announcement counts all selected IDs.
  const table = page.getByRole("grid", { name: "Project work" });
  const selectPage = table.getByRole("checkbox", { name: "Select all rows on this page" });
  const total = page.getByRole("group", { name: "Bulk selection" }).getByRole("status");
  await table.getByRole("columnheader", { name: "Select all rows on this page" }).locator("label").click();
  await expect(total).toHaveText("7 selected");
  await page.getByRole("button", { name: "Next page" }).click();
  const nextRow = table.getByRole("row", { name: "TW-011" }).getByRole("checkbox");
  await nextRow.press("Space");
  await expect(page.getByRole("log").filter({ hasText: "8 items selected" })).toHaveCount(1);
  await nextRow.press("Space");
  await expect(selectPage).not.toBeChecked();
  await expect(total).toHaveText("7 selected");
  await expect(page.getByRole("log").filter({ hasText: /7 items selected\.$/ })).toHaveCount(1);
});

test("applying a reopened number keeps the exact threshold and matching rows", async ({ page }) => {
  await page.goto(canvas);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("option", { name: "Effort" }).click();
  await page.getByRole("option", { name: "less than", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Filter number" });
  await input.fill("2.0001");
  await input.press("Enter");
  const value = page.getByRole("button", { name: "Value: 2.0001", exact: true });
  await value.click();
  await expect(input).toHaveValue("2.0001");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(value).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 16");
});

test("clearing a date segment blocks a partial range until the day is restored", async ({ page }) => {
  await page.goto(canvas);
  await page.getByText("State inspector", { exact: true }).click();
  await page.getByRole("combobox", { name: "Add filter rule" }).selectOption("Date range");
  await page.getByRole("button", { name: "Filters, 1 applied" }).click();
  await page.getByRole("button", { name: "Value: 2026-11-01, 2026-11-05" }).click();
  const end = page.getByRole("spinbutton", { name: /^day, End Date/ });
  const apply = page.getByRole("button", { name: "Apply", exact: true });
  const pager = page.getByRole("navigation", { name: "Table pages" });
  await end.press("ArrowDown");
  await apply.click();
  await expect(pager).toContainText("1–10 of 12");
  await page.getByRole("button", { name: "Value: 2026-11-01, 2026-11-04" }).click();
  await page.getByRole("spinbutton", { name: /^day, Start Date/ }).press("ArrowUp");
  await end.press("Backspace");
  await expect(apply).toBeDisabled();
  await end.press("Enter");
  await expect(end).toBeFocused();
  await end.pressSequentially("04");
  await apply.click();
  await expect(page.getByRole("button", { name: "Value: 2026-11-02, 2026-11-04" })).toBeVisible();
  await expect(pager).toContainText("1–9 of 9");
});

test("a preset taking ownership removes an incompatible builder rule", async ({ page }) => {
  await page.goto(manager);
  const view = preview(page);
  const searchPreset = page.getByRole("checkbox", { name: "Search work" });
  await searchPreset.uncheck();
  await view.getByRole("button", { name: "Filters", exact: true }).click();
  await view.getByRole("option", { name: "Work item", exact: true }).click();
  await view.getByRole("option", { name: "contains", exact: true }).click();
  await view.getByRole("textbox", { name: /value/i }).fill("design");
  await view.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(view.getByRole("navigation", { name: "Table pages" })).toContainText("of 4");
  await searchPreset.check();
  await expect(view.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 48");
  await expect(view.getByRole("searchbox", { name: "Search work" })).toBeVisible();
  await view.getByText("State inspector", { exact: true }).click();
  const launcher = view.getByRole("combobox", { name: "Add filter rule" });
  await expect(launcher.locator("option")).toHaveCount(13);
  await launcher.selectOption("Number range");
  await expect(view.getByLabel("Accepted query")).toContainText('"operator": "between"');
  await expect(view.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 32");
});

test("simulated server delays page and search responses and discards superseded requests", async ({ page }) => {
  await page.clock.install();
  await page.goto(`${manager}&args=mode:server;sort:multi`);
  const view = preview(page);
  const table = view.getByRole("grid", { name: "Project work" });
  const pager = view.getByRole("navigation", { name: "Table pages" });
  await expect(control(page, "mode")).toHaveValue("Server simulation");
  await expect(table.getByText("Loading records…", { exact: true })).toBeVisible();
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toHaveCount(0);
  await expect(pager).toHaveCount(0);
  await page.clock.fastForward(5_000);
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  const status = view.getByRole("status").filter({ hasText: "Updating records. Showing previous results." });
  const sharedSpinner = view.locator(".tw-toolbar-group .spinner");
  const next = pager.getByRole("button", { name: "Next page" });
  await next.press("Enter");
  await expect(view.getByRole("status")).toHaveText("Loading page 2. Showing previous results.");
  const destination = pager.getByRole("button", { name: "Page 2" });
  await expect(destination.locator(".spinner")).toBeVisible();
  await expect(view.locator(".tw-table-frame .spinner")).toHaveCount(1);
  await expect(pager.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
  await expect(next).toBeFocused();
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await expect(next).toBeDisabled();
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("11–20 of 48");
  await expect(destination).toHaveAttribute("aria-current", "page");
  await expect(next).toBeFocused();

  await view.getByText("State inspector", { exact: true }).click();
  const accepted = view.getByLabel("Accepted query");
  const search = view.getByRole("searchbox", { name: "Search work" });
  await search.fill("documentation");
  await search.press("Enter");
  await expect(accepted).toContainText('"search": "documentation"');
  await expect(status).toHaveCount(1);
  await expect(view.locator(".tw-record-search .spinner")).toBeVisible();
  await expect(view.getByRole("button", { name: "Clear search", exact: true })).toBeEnabled();
  await expect(search).toBeFocused();
  await expect(sharedSpinner).toHaveCount(0);
  await page.clock.fastForward(3_000);
  await search.fill("design");
  await search.press("Enter");
  await expect(accepted).toContainText('"search": "design"');
  await page.clock.fastForward(2_500);
  await expect(status).toHaveCount(1);
  await expect(table.getByRole("rowheader", { name: "TW-011" })).toBeVisible();
  await expect(table.getByRole("row", { name: "TW-011" }).getByRole("checkbox")).toBeDisabled();
  await expect(pager).toContainText("11–20 of 48");
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("1–4 of 4");
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toBeVisible();
  await expect(table.getByRole("rowheader", { name: "TW-002" })).toHaveCount(0);
  await expect(view.getByRole("button", { name: "Clear search", exact: true })).toBeVisible();

  await view.getByRole("tab", { name: "Ready", exact: true }).click();
  await expect(view.getByRole("tab", { name: "Ready", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(sharedSpinner).toBeVisible();
  await expect(view.locator(".tw-table-frame .spinner")).toHaveCount(1);
  await expect(pager).toContainText("1–4 of 4");
  await view.getByRole("tab", { name: "All work" }).click();
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toBeVisible();

  const tableState = control(page, "recovery");
  await tableState.selectOption({ label: "Refresh current results" });
  await expect(sharedSpinner).toBeVisible();
  await expect(view.getByRole("status").filter({ hasText: "Refreshing the displayed results." })).toHaveCount(1);
  await expect(pager).toContainText("1–4 of 4");
  await tableState.selectOption({ label: "Refresh failed" });
  const retry = view.getByRole("button", { name: "Retry update" });
  await expect(view.locator('[data-tone="warning"]').getByRole("alert")).toContainText("Records could not be refreshed");
  await retry.click();
  await expect(sharedSpinner).toBeVisible();
  await page.clock.fastForward(5_000);
  await expect(sharedSpinner).toHaveCount(0);

  await tableState.selectOption({ label: "Retain previous results" });
  await expect(sharedSpinner).toBeVisible();
  await search.fill("billing");
  await search.press("Enter");
  await expect(accepted).toContainText('"search": "billing"');
  await page.clock.fastForward(5_000);
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toBeVisible();
  await tableState.selectOption({ label: "Update failed · retain previous results" });
  await expect(view.locator('[data-tone="danger"]').getByRole("alert")).toContainText("Records could not be updated");
  await retry.click();
  await expect(status).toHaveCount(1);
  await page.clock.fastForward(5_000);
  await expect(table.getByRole("rowheader", { name: "TW-011" })).toBeVisible();
  await tableState.selectOption({ label: "Access revoked" });
  await expect(view.getByRole("alert")).toContainText("No rows or page facts");
  await expect(table).toHaveCount(0);
  await view.getByRole("button", { name: "Restore table access" }).click();
  await expect(table.getByText("Loading records…", { exact: true })).toBeVisible();
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("1–10 of 48");

  await view.getByRole("button", { name: "Sort", exact: true }).click();
  await view.getByRole("option", { name: "Effort", exact: true }).click();
  await view.getByRole("option", { name: "Descending", exact: true }).click();
  await page.keyboard.press("Escape");
  const sort = view.getByRole("button", { name: "Sort, 1 applied" });
  await expect(sharedSpinner).toBeVisible();
  await expect(sort.locator(".tw-icon-sort")).toBeVisible();
  await expect(sort).toBeFocused();
  await expect(table.getByRole("rowheader", { name: "TW-001" })).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await sort.press("Enter");
  await view.getByRole("button", { name: "+ Add sort", exact: true }).press("Enter");
  await expect(view.getByRole("option", { name: "Due date", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.clock.fastForward(5_000);
  await expect(sharedSpinner).toHaveCount(0);

  await view.getByRole("button", { name: "Filters", exact: true }).click();
  await view.getByRole("option", { name: "Effort", exact: true }).click();
  await view.getByRole("option", { name: "greater than", exact: true }).click();
  await view.getByRole("textbox", { name: "Filter number" }).fill("10");
  await view.getByRole("button", { name: "Apply", exact: true }).click();
  const filters = view.getByRole("button", { name: "Filters, 1 applied" });
  const addFilter = view.getByRole("button", { name: "+ Filter", exact: true });
  await expect(sharedSpinner).toBeVisible();
  await expect(filters.locator(".tw-icon-filter")).toBeVisible();
  await addFilter.press("Enter");
  await expect(view.getByRole("option", { name: "Due date", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(addFilter).toBeFocused();
  await filters.press("Enter");
  await expect(sharedSpinner).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await page.clock.fastForward(5_000);
  await expect(sharedSpinner).toHaveCount(0);

  await filters.press("Enter");
  await view.getByRole("region", { name: "Filter builder" }).getByRole("button", { name: "Clear", exact: true }).press("Enter");
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("1–10 of 48");
  const settings = view.getByRole("button", { name: "Settings", exact: true });
  await settings.press("Enter");
  await view.getByRole("button", { name: /Load limit/ }).press("Enter");
  await view.getByRole("radio", { name: "25", exact: true }).press("Space");
  await expect(sharedSpinner).toBeVisible();
  await expect(pager.locator(".spinner")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect(pager).toContainText("1–10 of 48");
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("1–25 of 48");
  await expect(sharedSpinner).toHaveCount(0);

  await view.getByRole("button", { name: "Region", exact: true }).click();
  await view.getByRole("option", { name: "North", exact: true }).click();
  const region = view.getByRole("button", { name: "Region: North", exact: true });
  await expect(region.locator(".spinner")).toBeVisible();
  await expect(view.locator(".tw-table-frame .spinner")).toHaveCount(1);
  await page.clock.fastForward(5_000);
  await expect(region.locator(".spinner")).toHaveCount(0);
  await expect(region.locator(".select__indicator")).toBeVisible();
});

test("a failed page request keeps the narrow RTL pager stable and retries the same request", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto(`${canvas}&args=mode:server;locale:ar-EG;responses:fail-once;refreshEffect:pulse;gallery:false`);
  const pager = page.getByRole("navigation", { name: "صفحات الجدول" });
  await expect(page.getByRole("status")).toContainText("جارٍ تحميل السجلات");
  await page.clock.fastForward(5_000);
  await expect(page.getByRole("alert")).toContainText("تعذّر تحميل السجلات");
  await expect(pager).toHaveCount(0);
  await page.getByRole("button", { name: "Retry", exact: true }).press("Enter");
  await page.clock.runFor(50);
  await expect(page.getByRole("region", { name: "Project work", exact: true })).toBeFocused();
  await page.clock.fastForward(5_000);

  const next = pager.getByRole("button", { name: "التالي" });
  await next.scrollIntoViewIfNeeded();
  const pagerTop = () => pager.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
  const before = await pagerTop();
  await next.press("Enter");
  await expect(next).toBeFocused();
  await expect(next).toBeDisabled();
  await expect(pager.locator(".spinner")).toBeVisible();
  expect(await pagerTop()).toBeCloseTo(before, 0);
  const body = page.locator(".tw-table-body");
  const content = body.locator(".tw-table-cell-content").first();
  await expect(content).toHaveCSS("opacity", "0.9");
  await expect(body).toHaveCSS("opacity", "1");
  await expect(body).toHaveCSS("animation-name", "none");
  await page.clock.fastForward(5_000);
  await expect(page.getByRole("alert")).toContainText("النتائج السابقة");
  await expect(content).toHaveCSS("opacity", "1");
  await expect(pager.locator(".spinner")).toHaveCount(0);
  await expect(page.getByRole("rowheader", { name: "TW-001" })).toBeVisible();

  const retry = page.getByRole("button", { name: "Retry update" });
  await expect(retry).toBeInViewport();
  await retry.press("Enter");
  await expect(pager.locator(".spinner")).toBeVisible();
  await page.clock.fastForward(5_000);
  await expect(page.getByRole("rowheader", { name: "TW-011" })).toBeVisible();
  await expect(pager.locator(".spinner")).toHaveCount(0);
});

test("phone Gallery reveals the requested first card after a paging retry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install();
  await page.goto(`${canvas}&args=mode:server;responses:fail-once`);
  await expect(page.getByRole("status")).toContainText("Loading records");
  await page.clock.fastForward(5_000);
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await page.clock.fastForward(5_000);

  const pager = page.getByRole("navigation", { name: "Table pages" });
  const first = page.getByRole("list", { name: "Project work" }).getByRole("article").first();
  await pager.getByRole("button", { name: "Next page" }).click();
  await page.clock.fastForward(5_000);
  await expect(first).toContainText("TW-001");
  await expect(first).not.toBeInViewport();
  await expect(pager).toContainText("1–10 of 48");
  await page.getByRole("button", { name: "Retry update" }).click();
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("11–20 of 48");
  await expect(first).toContainText("TW-011");
  await expect(first).toBeInViewport({ ratio: 1 });
});

test("changing a tab in the pulse preview resumes server responses", async ({ page }) => {
  await page.clock.install();
  await page.goto("?path=/docs/playground--start-here");
  const view = preview(page);
  await view.getByRole("link", { name: "Watch the pulse" }).click();
  const pager = view.getByRole("navigation", { name: "Table pages" });
  const resume = view.getByRole("button", { name: "Resume results" });
  const spinner = view.locator(".tw-toolbar-group .spinner");
  await expect(resume).toBeVisible();
  await expect(spinner).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");

  await view.getByRole("tab", { name: "Ready", exact: true }).click();
  await expect(resume).toHaveCount(0);
  await expect(spinner).toBeVisible();
  await expect(pager).toContainText("1–10 of 48");
  await page.clock.fastForward(5_000);
  await expect(pager).toContainText("1–10 of 16");
  await expect(spinner).toHaveCount(0);
});

test("phone filters return from the nested editor to applied rules without expanding the table", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(canvas);
  const filters = page.getByRole("button", { name: /^Filters/ });
  await filters.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Filters", exact: true });
  const add = sheet.getByRole("button", { name: "+ Filter", exact: true });
  // HeroUI moves focus after the sheet's native scroll animation finishes.
  const picker = page.getByRole("dialog", { name: "Filter by" });
  await expect(picker).toBeFocused();
  const sheets = page.locator('[data-slot="sheet-content"]');
  await expect(sheets).toHaveCount(1);
  await picker.getByRole("option", { name: "Effort" }).click();
  await page.getByRole("option", { name: "greater than", exact: true }).click();
  const number = page.getByRole("textbox", { name: "Filter number" });
  await number.fill("10");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(add).toBeFocused();
  await add.press("Enter");
  await expect(picker).toBeFocused();
  await expect(sheets).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(sheets).toHaveCount(1);
  await expect(add).toBeFocused();
  const value = sheet.getByRole("button", { name: "Value: 10" });
  await value.click();
  await expect(page.getByRole("dialog", { name: "Effort greater than" })).toBeFocused();
  await number.fill("20");
  await number.press("Escape");
  await expect(sheets).toHaveCount(1);
  await expect(value).toBeFocused();
  await sheet.getByRole("button", { name: "Show 8 results" }).click();
  await expect(sheets).toHaveCount(0);
  await expect(filters).toBeFocused();
  await expect(filters).toHaveAccessibleName("Filters, 1 applied");
  await expect(page.getByRole("region", { name: "Filter builder" })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–8 of 8");
  await filters.click();
  await expect(sheet).toBeFocused();
  await expect(value).toBeVisible();
  await sheet.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(value).toHaveCount(0);
  await expect(add).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Show 48 results" })).toBeEnabled();
  await sheet.getByRole("button", { name: "Close Filters" }).click();
  await expect(sheets).toHaveCount(0);
  await filters.click();
  await expect(picker).toBeFocused();
});

test("phone sorting edits directions in place and preserves priority across layouts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${canvas}&args=sort:multi`);
  const picker = page.getByRole("dialog", { name: "Sort by" });
  const rules = page.getByRole("dialog", { name: "Sort rules" });
  const add = rules.getByRole("button", { name: "+ Add sort" });
  const option = (name: string) => page.getByRole("option", { name, exact: true });
  await page.getByRole("button", { name: "Sort", exact: true }).press("Enter");
  await expect(picker).toBeFocused();
  await option("Effort").click();
  await option("Descending").click();
  await expect(add).toBeFocused();
  await add.press("Enter");
  await expect(picker).toBeFocused();
  await expect(picker.getByRole("option", { name: "Effort" })).toHaveCount(0);
  await option("Due date").click();
  await option("Ascending").click();
  await expect(add).toBeFocused();
  await rules.getByRole("button", { name: "Effort: Descending" }).press("Enter");
  const edit = page.getByRole("dialog", { name: "Effort" });
  await expect(edit).toBeFocused();
  await expect(edit.getByRole("option", { selected: true })).toHaveText("Descending");
  await option("Ascending").click();
  await expect(rules.getByRole("button", { name: "Effort: Ascending" })).toBeFocused();
  await rules.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("button", { name: "Sort, 2 applied" })).toBeFocused();
  await page.setViewportSize({ width: 1200, height: 844 });
  await expect(page.getByRole("columnheader", { name: /Effort/ })).toHaveAttribute("aria-sort", "ascending");
  await expect(page.getByRole("columnheader", { name: /Due date/ })).toContainText("2");
});

test("Gallery stays stable when shorter cards release a scrollbar gutter", async ({ page }) => {
  await page.goto(canvas);
  const panel = page.getByRole("region", { name: "Live table" });
  const grid = panel.getByRole("grid", { name: "Project work" });
  await expect(grid).toBeVisible();
  // Emulate a 15px classic scrollbar even when Chromium hides scrollbars.
  await page.addStyleTag({ content: `
    .lab-preview { width: 646px; box-sizing: border-box; }
    .lab-preview:has([role="grid"]) { padding-right: 15px; }
  ` });
  const gallery = panel.getByRole("list", { name: "Project work" });
  await expect(gallery).toBeAttached();
  expect(await gallery.evaluate(async (list) => {
    for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame);
    return list.isConnected;
  })).toBe(true);
  await panel.evaluate(element => { element.style.width = "655px"; });
  await expect(grid).toBeVisible();
});

test("Auto clears only the current width and preserves the load limit and page", async ({ page }) => {
  await page.goto(`${canvas}&args=mode:server;responses:immediate`);
  const panel = page.getByRole("region", { name: "Live table" });
  const grid = panel.getByRole("grid", { name: "Project work" });
  const gallery = panel.getByRole("list", { name: "Project work" });
  const pager = panel.getByRole("navigation", { name: "Table pages" });
  const settings = panel.getByRole("button", { name: "Settings", exact: true });
  const resize = (width: string) => panel.evaluate((element, value) => { element.style.width = value; }, width);
  async function chooseLayout(name: "Gallery" | "Table" | "Auto", current = "Auto") {
    await settings.press("Enter");
    await expect(page.getByRole("button", { name: "Reset to defaults" })).toHaveCount(0);
    await page.getByRole("button", { name: "Layout 0" }).press("Enter");
    await expect(page.getByRole("radiogroup", { name: "Layout" }).getByRole("radio")).toHaveCount(3);
    await expect(page.getByRole("radio", { name: current, exact: true })).toBeChecked();
    await page.getByRole("radio", { name, exact: true }).press("Space");
    await page.keyboard.press("Escape");
    await expect(settings).toBeFocused();
  }

  await expect(grid).toBeVisible();
  await chooseLayout("Gallery");
  await expect(gallery).toBeVisible();
  // Keep the viewport wide: the narrow frame has room for one card, with space left over.
  await resize("500px");
  const card = gallery.getByRole("article").first();
  await expect(card).toBeVisible();
  const width = await card.evaluate(element => element.getBoundingClientRect().width);
  expect(width).toBeGreaterThanOrEqual(280);
  expect(width).toBeLessThanOrEqual(420);
  await chooseLayout("Table");
  await expect(grid).toBeVisible();
  await resize("");
  await expect(gallery).toBeVisible();
  await expect(page.locator('pre[aria-label="Last proposal"]')).toHaveText("No changes proposed yet.");

  await settings.press("Enter");
  await page.getByRole("button", { name: /Load limit/ }).press("Enter");
  await page.getByRole("radio", { name: "25", exact: true }).press("Space");
  await page.keyboard.press("Escape");
  await expect(pager).toContainText("1–25 of 48");
  await pager.getByRole("button", { name: "Next page" }).click();
  await expect(pager).toContainText("26–48 of 48");
  await chooseLayout("Auto", "Gallery");
  await expect(pager).toContainText("26–48 of 48");
  await expect(grid).toBeVisible();
  await resize("500px");
  await expect(grid).toBeVisible();
  await chooseLayout("Auto", "Table");
  await expect(gallery).toBeVisible();
  await expect(pager).toContainText("26–48 of 48");
});

test("the narrow canvas shows cards in RTL and fallback locales and keeps native markup in headless mode", async ({ page, axe }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${canvas}&args=locale:ar-EG`);
  await expect(page.getByRole("button", { name: "الفلاتر", exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Project work" }).getByText("TW-001")).toBeInViewport();
  expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBe(390);
  const settings = page.getByRole("button", { name: "الإعدادات", exact: true });
  await settings.press("Enter");
  await expect(page.getByRole("dialog", { name: "الإعدادات", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await page.goto(`${canvas}&args=locale:fr-FR`);
  await expect(page.getByRole("button", { name: "Filters", exact: true })).toBeVisible();
  expect((await axe.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.goto(`${canvas}&args=renderer:headless`);
  await expect(page.getByRole("table", { name: "Native project work" })).toBeVisible();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByRole("navigation", { name: "Native table pages" })).toContainText("Page 2 · 48 records");
});

test("date presets open in the fixture month and apply and clear their own shortcuts", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-15T12:00:00Z"));
  await page.goto(manager);
  const view = preview(page);
  const workWindow = page.getByRole("checkbox", { name: "Work window", exact: true });
  await expect(workWindow).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Work tags", exact: true })).not.toBeChecked();
  await workWindow.check();
  await page.setViewportSize({ width: 390, height: 844 });

  const pager = view.getByRole("navigation", { name: "Table pages" });
  const calendar = view.getByRole("dialog");
  await view.getByRole("button", { name: "Work window", exact: true }).click();
  await expect(calendar.getByRole("heading", { name: /November 2026/ })).toBeVisible();
  await calendar.getByRole("button", { name: "November 1–5", exact: true }).press("Enter");
  await expect(pager).toContainText("1–10 of 14");
  await expect(view.getByRole("button", { name: /^Work window:/ })).toBeFocused();

  await view.getByRole("button", { name: "Planned day", exact: true }).click();
  await expect(calendar.getByRole("heading", { name: /November 2026/ })).toBeVisible();
  await calendar.getByRole("button", { name: "November 3", exact: true }).click();
  await expect(pager).toContainText("1–3 of 3");

  await view.getByRole("button", { name: /^Planned day:/ }).click();
  await calendar.getByRole("button", { name: "Clear Planned day", exact: true }).click();
  await expect(pager).toContainText("1–10 of 14");
  await view.getByRole("button", { name: /^Work window:/ }).click();
  await calendar.getByRole("button", { name: "Clear Work window", exact: true }).click();
  await expect(pager).toContainText("1–10 of 48");
});

test("the bulk bar leaves toolbar controls accessible and only accepted filter changes clear rows selected", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(canvas);
  const table = page.getByRole("grid", { name: "Project work" });
  const gallery = page.getByRole("list", { name: "Project work" });
  await gallery.getByRole("checkbox", { name: "Select Design review", exact: true }).press("Space");
  const bulk = page.getByRole("group", { name: "Bulk selection" });
  await expect(bulk.getByRole("status")).toHaveText("1 selected");
  const actions = bulk.getByRole("button", { name: "Actions", exact: true });
  await actions.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Actions", exact: true });
  await expect(sheet).toBeFocused();
  await sheet.getByRole("button", { name: "Review selected" }).press("Enter");
  await expect(actions).toBeFocused();
  const review = page.getByText("1 selected · 1 currently loaded.");
  await expect(review).toBeInViewport();
  await page.setViewportSize({ width: 960, height: 844 });
  await expect(table.getByRole("row", { name: "TW-001" }).getByRole("checkbox")).toBeChecked();
  await expect(gallery).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(gallery.getByRole("checkbox", { name: "Select Design review", exact: true })).toBeChecked();

  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  const settingsSheet = page.getByRole("dialog", { name: "Settings", exact: true });
  await expect(settingsSheet).toBeFocused();
  await expect(settingsSheet.getByRole("button", { name: "Reset to defaults" })).toHaveCount(0);
  await expect(settingsSheet.getByRole("button", { name: /Shown columns/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Layout 0", exact: true }).press("Enter");
  const layout = page.getByRole("dialog", { name: "Layout", exact: true });
  await expect(layout).toBeFocused();
  const auto = layout.getByRole("radio", { name: "Auto" });
  await expect(layout.getByRole("radio").nth(0)).toHaveAccessibleName("Table");
  await expect(layout.getByRole("radio").nth(1)).toHaveAccessibleName("Gallery");
  await expect(layout.getByRole("radio").nth(2)).toHaveAccessibleName("Auto");
  await expect(auto).toBeChecked();
  await auto.press("ArrowLeft");
  await expect(layout.getByRole("radio", { name: "Gallery" })).toBeChecked();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("radio", { name: "Table" })).toBeChecked();
  await page.getByRole("switch", { name: "Keep cell text on one line" }).press("Space");
  await page.getByRole("switch", { name: "Show vertical lines" }).press("Space");
  await layout.getByRole("button", { name: "Done" }).press("Enter");
  await expect(page.getByRole("button", { name: "Layout 2", exact: true })).toBeFocused();
  const columns = settingsSheet.getByRole("button", { name: /Shown columns/ });
  await columns.click();
  await expect(page.getByRole("dialog", { name: "Shown columns" })).toBeFocused();
  await page.getByRole("checkbox", { name: "Updated", exact: true }).press("Space");
  await page.keyboard.press("Escape");
  await expect(columns).toBeFocused();
  await settingsSheet.getByRole("button", { name: "Done" }).press("Enter");
  await expect(settings).toBeFocused();
  await expect(table).toHaveAttribute("data-single-line", "true");
  await expect(table).toHaveAttribute("data-vertical-lines", "true");
  await expect(bulk).toContainText("1 selected");
  await expect(gallery).toHaveCount(0);
  await expect(table.getByRole("row", { name: "TW-001" }).getByRole("checkbox")).toBeChecked();
  await expect(table.getByRole("row", { name: "TW-001" }).getByRole("gridcell", { name: /Nov 1, 2026.*11:59/ })).toBeVisible();
  await expect(table.getByRole("row", { name: "TW-002" }).getByRole("gridcell", { name: /Nov 2, 2026.*12:00/ })).toBeVisible();
  await page.setViewportSize({ width: 960, height: 844 });
  await settings.press("Enter");
  await page.getByRole("button", { name: "Layout 2", exact: true }).press("Enter");
  await expect(page.getByRole("radio", { name: "Table", exact: true })).toBeChecked();
  await page.getByRole("radio", { name: "Auto" }).press("Space");
  await page.keyboard.press("Escape");
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader", { name: /Updated/ })).toBeVisible();
  await expect(table).toHaveAttribute("data-single-line", "true");
  await expect(table).toHaveAttribute("data-vertical-lines", "true");
  await expect(page.locator('pre[aria-label="Last proposal"]')).toHaveText("No changes proposed yet.");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(gallery.getByRole("checkbox", { name: "Select Design review", exact: true })).toBeChecked();
  await bulk.getByRole("button", { name: "Clear selection" }).press("Enter");
  await expect(bulk).toHaveCount(0);
  await expect(review).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "All work" })).toBeFocused();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(manager);
  const view = preview(page);
  const choose = view.getByRole("grid").getByRole("checkbox", { name: /^Select .* TW-/ }).first();
  const selection = view.getByRole("group", { name: "Bulk selection" });
  await choose.press("Space");
  const region = view.getByRole("button", { name: "Region", exact: true });
  await region.press("Enter");
  const menu = view.getByRole("dialog", { name: "Region" });
  const allRegions = menu.getByRole("option", { name: "All regions", exact: true });
  await expect(menu.getByRole("option")).toHaveText(["North", "South", "All regions"]);
  await expect(allRegions).toHaveAttribute("aria-selected", "true");
  await view.getByRole("option", { name: "North", exact: true }).click();
  const activeRegion = view.getByRole("button", { name: "Region: North", exact: true });
  const updates = control(page, "policy");
  await expect(selection).toHaveCount(0);
  await choose.press("Space");
  await view.getByText("State inspector", { exact: true }).click();
  await updates.selectOption({ label: "App rejects changes" });
  await activeRegion.click();
  await expect(view.getByRole("option", { name: "North", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(menu.getByRole("button", { name: "Clear selection" })).toHaveCount(0);
  await allRegions.press("Enter");
  await expect(activeRegion).toHaveAttribute("aria-expanded", "true");
  await expect(view.getByRole("option", { name: "North", exact: true })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(view.getByRole("heading", { name: "Last proposal Rejected" })).toBeVisible();
  await expect(selection).toContainText("1 selected");
  await updates.selectOption({ label: "App accepts changes" });
  await activeRegion.click();
  await allRegions.press("Enter");
  await expect(region).toBeFocused();
  await expect(view.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 48");
  await expect(selection).toHaveCount(0);
});
