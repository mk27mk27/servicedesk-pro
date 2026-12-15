const { test, expect } = require("@playwright/test");

test("page and assets respond successfully without unexpected page errors", async ({ page }) => {
  const exceptions = [];
  page.on("pageerror", function (error) { exceptions.push(error.message); });
  const response = await page.goto("/");
  expect(response.status()).toBe(200);
  const cssResponse = await page.request.get("/css/style.css");
  const jsResponse = await page.request.get("/js/app.js");
  expect(cssResponse.status()).toBe(200);
  expect(jsResponse.status()).toBe(200);
  await expect(page.locator("body")).toBeVisible();
  expect(exceptions).toEqual([]);
});
