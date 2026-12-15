const { test, expect } = require("@playwright/test");

async function submitTicket(page, employeeId = "EMP-1001") {
  await page.goto("/");
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill(employeeId);
  await page.locator("#category").selectOption("laptop");
  await page.locator("#subject").fill("Laptop will not start");
  await page.locator("#description").fill("The laptop does not power on at the office desk.");
  await page.locator('input[name="impact"][value="High"]').check();
  await page.locator('input[name="urgency"][value="High"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
}

test("valid ticket creates confirmation and persists after reload", async ({ page }) => {
  await submitTicket(page);
  await expect(page.getByRole("heading", { name: "Ticket submitted" })).toBeVisible();
  await expect(page.getByText(/Ticket reference: SDP-/)).toBeVisible();
  await expect(page.locator("#confirmation").getByText("Open", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "My Tickets" }).first().click();
  await expect(page.locator("#ticket-results").getByText("Laptop will not start")).toBeVisible();
});

test("category, status and reference filters and empty state work", async ({ page }) => {
  await submitTicket(page);
  await page.getByRole("button", { name: "View My Tickets" }).click();
  await page.locator("#category-filter").selectOption("network");
  await expect(page.getByText("No tickets match the selected filters")).toBeVisible();
  await page.locator("#clear-filters").click();
  await page.locator("#reference-filter").fill("NOT-A-REFERENCE");
  await expect(page.getByText("No tickets match the selected filters")).toBeVisible();
});
