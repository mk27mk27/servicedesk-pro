const { test, expect } = require("@playwright/test");

test.skip(
  process.env.SERVICEDESK_INCIDENT_EXERCISE !== "APPROVED",
  "Run only against the separately approved isolated v2.0.0 exercise environment."
);

test("isolated v2.0.0 records expected priority failure and does not create a ticket", async ({ page }) => {
  const telemetryEvents = [];
  await page.route("https://collector.example/**", async (route) => {
    telemetryEvents.push(route.request().postData() || "");
    await route.fulfill({ status: 202, body: "accepted" });
  });

  await page.goto("/");
  await expect(page.locator("#release-version")).toHaveText("v2.0.0");
  await page.evaluate(() => localStorage.setItem("servicedesk.telemetry.endpoint", "https://collector.example/rum"));
  await page.reload();
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-9001");
  await page.locator("#category").selectOption("network");
  await page.locator("#subject").fill("Isolated priority failure drill");
  await page.locator("#description").fill("Fictional data for an approved isolated exercise only.");
  await page.locator('input[name="impact"][value="High"]').check();
  await page.locator('input[name="urgency"][value="High"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();

  await expect(page.locator("#form-message")).toContainText("failed unexpectedly");
  await expect(page.getByRole("heading", { name: "Ticket submitted" })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("servicedesk_tickets_v1") || "[]"))).toHaveLength(0);
  await expect.poll(() => telemetryEvents.join(" ")).toContain("ticket_submission_failure");
  await expect.poll(() => telemetryEvents.join(" ")).toContain("javascript_exception");
});
