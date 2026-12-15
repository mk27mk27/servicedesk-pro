const { test, expect } = require("@playwright/test");

test("deployed release serves the page and accepts a valid ticket", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto("/");
  expect(response && response.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Welcome to ServiceDesk Pro" })).toBeVisible();
  await expect(page.locator("#release-version")).toHaveText(/^v\d+\.\d+\.\d+$/);
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-9901");
  await page.locator("#category").selectOption("laptop");
  await page.locator("#subject").fill("Deployment smoke test request");
  await page.locator("#description").fill("Fictional smoke-test data only.");
  await page.locator('input[name="impact"][value="Medium"]').check();
  await page.locator('input[name="urgency"][value="Low"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await expect(page.getByRole("heading", { name: "Ticket submitted" })).toBeVisible();
  await expect(page.locator("#confirmation")).toContainText("P4");
  expect(errors).toEqual([]);
});
