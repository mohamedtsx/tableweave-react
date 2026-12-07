import type { Page, Request } from "@playwright/test";
import { expect, test } from "./fixtures.js";

const api = "/api/project-work";

async function holdResponse(page: Page, path: string, matches: (request: Request) => boolean = () => true) {
  let complete!: () => void;
  let captured!: (status: number) => void;
  let delivered!: () => void;
  const started = new Promise<number>((resolve) => { captured = resolve; });
  const hold = new Promise<void>((resolve) => { complete = resolve; });
  const finished = new Promise<void>((resolve) => { delivered = resolve; });
  await page.route(`**${path}`, async (route) => {
    if (!matches(route.request())) return route.continue();
    try {
      const response = await route.fetch();
      captured(response.status());
      await hold;
      await route.fulfill({ response });
    } finally { delivered(); }
  });
  return { started, complete, finished };
}

test("server filters preserve the latest rows and page facts", async ({ page }) => {
  const old = await holdResponse(page, api, (request) => request.postDataJSON().search === "design");
  await page.goto("/server.html");
  const pager = page.getByRole("navigation", { name: "Table pages" });
  const table = page.getByRole("grid", { name: "Server Project Work" });
  await expect(pager).toContainText("1–10 of 57");

  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("option", { name: "Effort", exact: true }).click();
  await page.getByRole("option", { name: "between", exact: true }).click();
  await page.getByLabel("Minimum", { exact: true }).fill("0");
  await page.getByLabel("Maximum", { exact: true }).fill("0");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(pager).toContainText("1–10 of 12");
  await page.getByRole("button", { name: "+ Filter", exact: true }).click();
  await page.getByRole("option", { name: "Assignee", exact: true }).click();
  await page.getByRole("option", { name: "is", exact: true }).click();
  await page.getByRole("option", { name: "Ada", exact: true }).click();
  await expect(pager).toContainText("1–4 of 4");

  const search = page.getByRole("searchbox", { name: "Search project work" });
  try {
    await search.fill("design");
    expect(await old.started).toBe(200);
    await expect(pager).toContainText("1–4 of 4");
    await expect(table.getByRole("row", { name: "SW-001" }).getByRole("checkbox")).toBeDisabled();
    await search.fill("release");
    await expect(table.getByText("No matching records.")).toBeVisible();
    await expect(pager).toContainText("0 results");
  } finally { old.complete(); }
  await old.finished;
  await expect(table.getByText("No matching records.")).toBeVisible();
  await expect(pager).toContainText("0 results");
  await expect(table.getByRole("rowheader", { name: /^SW-/ })).toHaveCount(0);
});

test("a malformed success cannot replace the displayed server page", async ({ page }) => {
  const initial = await holdResponse(page, api, (request) => request.postDataJSON().search === "");
  const pager = page.getByRole("navigation", { name: "Table pages" });
  const table = page.getByRole("grid", { name: "Server Project Work" });
  try {
    await page.goto("/server.html");
    expect(await initial.started).toBe(200);
    await expect(table.getByText("Loading records…")).toBeVisible();
    await expect(pager).toHaveCount(0);
  } finally { initial.complete(); }
  await initial.finished;
  await expect(pager).toContainText("1–10 of 57");
  await pager.getByRole("button", { name: "Next page" }).click();
  await expect(pager).toContainText("11–20 of 57");

  await page.route(`**${api}`, async (route) => {
    const request = route.request().postDataJSON();
    if (request.search !== "design") return route.fallback();
    expect(request.pagination.pageIndex).toBe(0);
    const response = await route.fetch();
    const payload = await response.json();
    delete payload.pagination;
    await route.fulfill({ response, json: payload });
  }, { times: 1 });

  await page.getByRole("searchbox", { name: "Search project work" }).fill("design");
  await expect(page.getByRole("alert")).toContainText("Showing previous results");
  await expect(pager).toContainText("11–20 of 57");
  await expect(pager.getByRole("button", { name: "Next page" })).toBeDisabled();
  const retained = table.getByRole("row", { name: "SW-011" });
  await expect(retained.getByRole("checkbox")).toBeDisabled();
  await expect(retained.getByRole("button", { name: "Details for SW-011" })).toBeDisabled();

  await page.getByRole("button", { name: "Retry" }).click();
  await expect(pager).toContainText("1–10 of 19");
  await expect(retained).toHaveCount(0);
});

test("server access loss closes scoped UI and does not reuse its rows or choices", async ({ page }) => {
  const openAssignees = async () => {
    await page.getByRole("button", { name: "Filters", exact: true }).click();
    await page.getByRole("option", { name: "Assignee", exact: true }).click();
    await page.getByRole("option", { name: "is", exact: true }).click();
  };
  await page.goto("/server.html");
  const table = page.getByRole("grid", { name: "Server Project Work" });
  const pager = page.getByRole("navigation", { name: "Table pages" });
  await expect(pager).toContainText("1–10 of 57");
  const row = table.getByRole("row", { name: "SW-001" });
  await row.press("Space");
  await expect(page.getByRole("group", { name: "Bulk selection" })).toContainText("1 selected");
  await row.getByRole("button", { name: "Details for SW-001" }).click();
  await expect(page.getByRole("dialog")).toContainText("SW-001");

  // Reproduce an app scope event even while the modal owns user focus.
  await page.getByText("Revoke demo access", { exact: true }).evaluate((button: HTMLButtonElement) => button.click());
  await expect(page.getByRole("alert")).toHaveText("Project Work access ended.");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(table).toHaveCount(0);
  await expect(pager).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Bulk selection" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Retry" })).toHaveCount(0);
  expect((await page.request.post(`${api}/assignees`, { data: { search: "" } })).status()).toBe(403);

  await page.getByRole("button", { name: "Use empty dataset" }).click();
  await expect(table.getByText("No records available for this view.")).toBeVisible();
  await expect(pager).toContainText("0 results");
  await openAssignees();
  await expect(page.getByText("No matching options")).toBeVisible();
  await expect(page.getByRole("option", { name: "Ada", exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Restore Project Work" }).click();
  await expect(pager).toContainText("1–10 of 57");
  await expect(row.getByRole("checkbox")).not.toBeChecked();

  const oldPage = await holdResponse(page, api, (request) => request.postDataJSON().pagination.pageIndex === 1);
  const oldOptions = await holdResponse(page, `${api}/assignees`, (request) => request.postDataJSON().search === "ad");
  try {
    await pager.getByRole("button", { name: "Next page" }).click();
    expect(await oldPage.started).toBe(200);
    await openAssignees();
    await expect(page.getByRole("option", { name: "Ada", exact: true })).toBeVisible();
    await page.getByRole("searchbox", { name: "Search options" }).fill("ad");
    expect(await oldOptions.started).toBe(200);
    await page.getByText("Use empty dataset", { exact: true }).evaluate((button: HTMLButtonElement) => button.click());
    await expect(table.getByText("No records available for this view.")).toBeVisible();
    await openAssignees();
    await expect(page.getByText("No matching options")).toBeVisible();
  } finally {
    oldPage.complete();
    oldOptions.complete();
  }
  await Promise.all([oldPage.finished, oldOptions.finished]);
  await expect(pager).toContainText("0 results");
  await expect(page.getByText("No matching options")).toBeVisible();
  await expect(page.getByRole("option", { name: "Ada", exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");

  // The server can revoke the fixture without going through the UI's scope controls.
  expect((await page.request.post(`${api}/access`, { data: { scope: "denied" } })).status()).toBe(200);
  await page.getByRole("searchbox", { name: "Search project work" }).fill("design");
  await expect(page.getByRole("alert")).toHaveText("Project Work access ended.");
  await expect(table).toHaveCount(0);
  await expect(pager).toHaveCount(0);
});
