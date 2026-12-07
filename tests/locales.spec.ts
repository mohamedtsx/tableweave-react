import { expect, test } from "./fixtures.js";

test("Arabic editors preserve Latin digits and English is the unsupported-locale fallback", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-11-10T12:00:00Z"));
  await page.goto("/filters.html");
  const language = page.getByLabel("Demo language");
  await language.selectOption("ar-EG");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

  const next = page.getByRole("button", { name: "الصفحة التالية", exact: true });
  await expect(next.locator('[data-slot="pagination-next-icon"]')).toHaveCSS("rotate", "180deg");
  await page.getByRole("button", { name: "الإعدادات", exact: true }).click();
  await page.getByRole("button", { name: /^الأعمدة الظاهرة/ }).click();
  const back = page.getByRole("button", { name: "العودة إلى الإعدادات", exact: true });
  await expect(back).toBeFocused();
  await expect(back.locator("svg")).toHaveCSS("scale", "-1 1");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "الإعدادات", exact: true })).toBeFocused();

  await page.getByRole("button", { name: "عوامل التصفية", exact: true }).click();
  await page.getByRole("option", { name: "Amount", exact: true }).click();
  await page.getByRole("option", { name: "يساوي", exact: true }).click();
  const amount = page.getByLabel("الرقم المطلوب للتصفية", { exact: true });
  await amount.fill("350");
  await page.getByRole("button", { name: "تطبيق", exact: true }).click();
  await expect(page.getByRole("grid")).toContainText("Operations handoff");
  await expect(page.getByRole("grid")).not.toContainText("Design review");
  await expect(page.getByRole("navigation", { name: "صفحات الجدول" })).toContainText(/1–1.* من 1/);

  await page.getByRole("button", { name: /إضافة عامل تصفية/ }).click();
  await page.getByRole("option", { name: "Due date", exact: true }).click();
  await page.getByRole("option", { name: "في تاريخ", exact: true }).click();
  await page.getByRole("button", { name: /^فتح التقويم/ }).click();
  const calendar = page.getByRole("grid", { name: /اختر تاريخًا/ });
  await expect(calendar).toBeVisible();
  await expect(calendar).not.toContainText(/[٠-٩۰-۹]/);
  await expect(calendar.getByText("15", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /^الشهر التالي/ })).toBeVisible();
  await calendar.getByText("5", { exact: true }).first().click();
  await page.getByRole("button", { name: "تطبيق", exact: true }).click();
  await expect(page.getByRole("button", { name: /^القيمة:.*5.*نوفمبر.*2026/ })).toBeVisible();

  await language.selectOption("fr-FR");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("button", { name: "Filters, 2 applied" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–1 of 1");
});

test("switching locale keeps retained server page facts and selected IDs, with logical RTL details", async ({ page }) => {
  const api = "**/api/project-work";
  const requests: unknown[] = [];
  page.on("request", (request) => { if (request.url().endsWith("/api/project-work")) requests.push(request.postDataJSON()); });
  await page.goto("/server.html");
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("1–10 of 57");
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByRole("navigation", { name: "Table pages" })).toContainText("11–20 of 57");
  const grid = page.getByRole("grid", { name: "Server Project Work" });
  const row = grid.getByRole("row").nth(1);
  const displayed = await row.getByRole("rowheader").innerText();
  await row.press("Space");
  await expect(row.getByRole("checkbox")).toBeChecked();

  await page.route(api, (route) => route.fulfill({ status: 503, body: "Unavailable" }));
  await page.getByRole("button", { name: "Sort", exact: true }).click();
  await page.getByRole("option", { name: "Name", exact: true }).click();
  await page.getByRole("option", { name: "Ascending", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alert")).toContainText("Showing previous results");
  const requestCount = requests.length;
  const language = page.getByLabel("Demo language");
  await language.selectOption("ar-EG");
  await expect(page.getByRole("alert")).toContainText("تُعرض النتائج السابقة");
  await expect(row.getByRole("rowheader")).toHaveText(displayed);
  await expect(page.getByRole("navigation", { name: "صفحات الجدول" })).toContainText(/11–20.* من 57/);
  await expect(page.getByRole("button", { name: "الصفحة التالية", exact: true })).toBeDisabled();
  await expect(page.getByRole("group", { name: "تحديد عدة صفوف" })).toContainText("1");
  expect(requests).toHaveLength(requestCount);

  await page.unroute(api);
  await page.getByRole("button", { name: /^الترتيب،/ }).click();
  await page.getByRole("button", { name: "مسح الكل", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(grid.getByRole("button", { name: /تفاصيل/ }).first()).toBeEnabled();
  const opener = grid.getByRole("button", { name: /تفاصيل/ }).first();
  await opener.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect.poll(async () => Math.round((await dialog.boundingBox())!.x)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();

  await page.setViewportSize({ width: 390, height: 700 });
  await opener.click();
  await expect.poll(async () => Math.round((await dialog.boundingBox())!.width)).toBe(390);
  await expect(page.getByRole("button", { name: "إغلاق التفاصيل" })).toBeFocused();
});
