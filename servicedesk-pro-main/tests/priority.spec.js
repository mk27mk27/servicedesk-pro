const { test, expect } = require("@playwright/test");

async function createTicket(page, options) {
  await page.goto("/");
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill(options.employeeId || "EMP-2001");
  await page.locator("#category").selectOption(options.category || "network");
  await page.locator("#subject").fill(options.subject || "VPN cannot connect");
  await page.locator("#description").fill("Fictional test description for this support request.");
  await page.locator(`input[name="impact"][value="${options.impact || "High"}"]`).check();
  await page.locator(`input[name="urgency"][value="${options.urgency || "High"}"]`).check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
}

test("priority matrix and response targets are deterministic", async ({ page }) => {
  await page.goto("/");
  const priorities = await page.evaluate(() => ["High", "Medium", "Low"].flatMap((impact) =>
    ["High", "Medium", "Low"].map((urgency) => ServiceDeskPriority.calculate(impact, urgency))));
  expect(priorities).toEqual(["P1", "P2", "P3", "P2", "P3", "P4", "P3", "P4", "P4"]);
  expect(await page.evaluate(() => ServiceDeskPriority.responseTargets)).toEqual({ P1: 1, P2: 4, P3: 8, P4: 24 });
});

test("valid ticket displays calculated priority and simulated response target", async ({ page }) => {
  await createTicket(page, { impact: "High", urgency: "Medium" });
  await expect(page.locator("#confirmation")).toContainText("P2");
  await expect(page.locator("#confirmation")).toContainText("4 hours (not an enforced SLA)");
  const record = await page.evaluate(() => JSON.parse(localStorage.getItem("servicedesk_tickets_v1"))[0]);
  expect(record.priority).toBe("P2");
  expect(record.responseTargetHours).toBe(4);
});

test("normalized duplicate open ticket is blocked", async ({ page }) => {
  await createTicket(page, { subject: " VPN   cannot connect ", employeeId: "EMP-2001" });
  await page.getByRole("button", { name: "Create Another Ticket" }).click();
  await page.locator("#employee-id").fill("emp-2001");
  await page.locator("#category").selectOption("network");
  await page.locator("#subject").fill("vpn cannot connect");
  await page.locator("#description").fill("Duplicate test data.");
  await page.locator('input[name="impact"][value="High"]').check();
  await page.locator('input[name="urgency"][value="High"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await expect(page.locator("#form-message")).toContainText("An open ticket already matches");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("servicedesk_tickets_v1")).length)).toBe(1);

  await page.getByRole("button", { name: "My Tickets" }).first().click();
  await page.getByRole("button", { name: "Move to In Progress" }).click();
  await page.getByRole("button", { name: "Move to Resolved" }).click();
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-2001");
  await page.locator("#category").selectOption("network");
  await page.locator("#subject").fill("VPN cannot connect");
  await page.locator("#description").fill("A repeated issue after the earlier ticket was resolved.");
  await page.locator('input[name="impact"][value="High"]').check();
  await page.locator('input[name="urgency"][value="High"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await expect(page.getByRole("heading", { name: "Ticket submitted" })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("servicedesk_tickets_v1")).length)).toBe(2);
});

test("priority filter and priority sort work", async ({ page }) => {
  await createTicket(page, { subject: "Critical VPN outage", employeeId: "EMP-2002", impact: "High", urgency: "High" });
  await page.getByRole("button", { name: "Create Another Ticket" }).click();
  await page.locator("#employee-id").fill("EMP-2003");
  await page.locator("#category").selectOption("laptop");
  await page.locator("#subject").fill("Low urgency laptop request");
  await page.locator("#description").fill("Fictional laptop test details.");
  await page.locator('input[name="impact"][value="Low"]').check();
  await page.locator('input[name="urgency"][value="Low"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await page.getByRole("button", { name: "View My Tickets" }).click();
  await page.locator("#priority-filter").selectOption("P1");
  await expect(page.locator("#ticket-results .ticket-card")).toHaveCount(1);
  await expect(page.locator("#ticket-results .priority")).toHaveText("P1 · 1h target");
  await page.locator("#clear-filters").click();
  await page.locator("#ticket-sort").selectOption("priority-asc");
  await expect(page.locator("#ticket-results .priority").first()).toHaveText("P1 · 1h target");
});
