const { test, expect } = require("@playwright/test");

test("persists tickets and release version under the canonical localStorage keys", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-1001");
  await page.locator("#category").selectOption("laptop");
  await page.locator("#subject").fill("Laptop setup request");
  await page.locator("#description").fill("Please help configure the demo laptop.");
  await page.locator('input[name="impact"][value="Low"]').check();
  await page.locator('input[name="urgency"][value="Low"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();

  const saved = await page.evaluate(() => ({
    keys: Object.keys(localStorage).sort(),
    ticket: JSON.parse(localStorage.getItem("servicedesk_tickets_v1"))[0],
    releaseVersion: localStorage.getItem("servicedesk_release_version")
  }));

  expect(saved.keys).toEqual(["servicedesk_release_version", "servicedesk_tickets_v1"]);
  expect(saved.ticket.status).toBe("Open");
  expect(saved.ticket.history).toHaveLength(1);
  expect(saved.ticket.history[0].status).toBe("Open");
  expect(saved.releaseVersion).toBe("v2.0.1");
});

test("removes corrupt ticket data and continues with an empty ticket list", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("servicedesk_tickets_v1", "{invalid json"));
  await page.reload();

  const storedTickets = await page.evaluate(() => localStorage.getItem("servicedesk_tickets_v1"));
  expect(storedTickets).toBeNull();
  await expect(page.getByText("No tickets yet. Create one to begin.")).toBeVisible();
});