const { test, expect } = require("@playwright/test");

async function expectNoHorizontalOverflow(page) {
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(hasOverflow).toBe(false);
}

test("navigation and ticket workflow fit the configured viewport", async ({ page }) => {
  await page.goto("/");
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: "Service Catalogue" }).click();
  await expect(page.locator("#catalogue-list .category-card")).toHaveCount(6);
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-1003");
  await page.locator("#category").selectOption("email");
  await page.locator("#subject").fill("Mailbox access help");
  await page.locator("#description").fill("The demo mailbox cannot be opened.");
  await page.locator('input[name="impact"][value="Medium"]').check();
  await page.locator('input[name="urgency"][value="Medium"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await expect(page.getByRole("heading", { name: "Ticket submitted" })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: "View My Tickets" }).click();
  await expect(page.locator("#ticket-results .ticket-card")).toHaveCount(1);
  await page.locator("#category-filter").selectOption("email");
  await expectNoHorizontalOverflow(page);
  await page.getByRole("button", { name: "Move to In Progress" }).click();
  await expect(page.locator("#ticket-results .status")).toHaveText("In Progress");
  await expectNoHorizontalOverflow(page);
});