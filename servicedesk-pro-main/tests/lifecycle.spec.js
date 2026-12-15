const { test, expect } = require("@playwright/test");

test("ticket lifecycle supports only forward transitions", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-1002");
  await page.locator("#category").selectOption("network");
  await page.locator("#subject").fill("No network access");
  await page.locator("#description").fill("The office network is unavailable.");
  await page.locator('input[name="impact"][value="Medium"]').check();
  await page.locator('input[name="urgency"][value="Medium"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await page.getByRole("button", { name: "View My Tickets" }).click();
  await page.getByRole("button", { name: "Move to In Progress" }).click();
  await expect(page.locator("#ticket-results .status").getByText("In Progress", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Move to Resolved" }).click();
  await expect(page.locator("#ticket-results .status").getByText("Resolved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Move to Closed" }).click();
  await expect(page.locator("#ticket-results .status").getByText("Closed", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Move to/ })).toHaveCount(0);
});
