const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("home loads with navigation and local statistics", async ({ page }) => {
  await expect(page).toHaveTitle(/ServiceDesk Pro/);
  await expect(page.getByRole("heading", { name: "Welcome to ServiceDesk Pro" })).toBeVisible();
  await expect(page.getByText("v1.0.0")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ticket statistics" })).toBeVisible();
});

test("catalogue loads six categories and navigation works", async ({ page }) => {
  await expect(page.locator("#home-catalogue .category-card")).toHaveCount(6);
  await page.getByRole("button", { name: "Service Catalogue" }).click();
  await expect(page.getByRole("heading", { name: "Service catalogue" })).toBeVisible();
  await expect(page.locator("#catalogue-list .category-card")).toHaveCount(6);
});
