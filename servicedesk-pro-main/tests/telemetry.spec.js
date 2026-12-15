const { test, expect } = require("@playwright/test");

test("optional browser traces use OTLP JSON, carry release, and omit ticket PII", async ({ page }) => {
  const payloads = [];
  await page.route("https://collector.example/**", async (route) => {
    payloads.push(JSON.parse(route.request().postData() || "{}"));
    await route.fulfill({ status: 200, body: "{}" });
  });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("servicedesk.telemetry.endpoint", "https://collector.example/otlp"));
  await page.reload();
  await page.getByRole("button", { name: "Create Ticket" }).first().click();
  await page.locator("#employee-id").fill("EMP-7777");
  await page.locator("#category").selectOption("email");
  await page.locator("#subject").fill("Fictional mailbox setup");
  await page.locator("#description").fill("Private description should not be sent to telemetry.");
  await page.locator('input[name="impact"][value="Medium"]').check();
  await page.locator('input[name="urgency"][value="High"]').check();
  await page.getByRole("button", { name: "Submit ticket" }).click();
  await expect(page.getByRole("heading", { name: "Ticket submitted" })).toBeVisible();
  await expect.poll(() => payloads.length).toBeGreaterThan(0);

  const serialized = JSON.stringify(payloads);
  expect(serialized).toContain("ticket_submission_success");
  expect(serialized).toContain("servicedesk-pro-browser");
  expect(serialized).toContain("v2.0.1");
  expect(serialized).not.toContain("EMP-7777");
  expect(serialized).not.toContain("Private description should not be sent");
  const firstSpan = payloads.flatMap((payload) => payload.resourceSpans || [])
    .flatMap((resource) => resource.scopeSpans || [])
    .flatMap((scope) => scope.spans || [])[0];
  expect(firstSpan.traceId).toMatch(/^[a-f0-9]{32}$/);
  expect(firstSpan.spanId).toMatch(/^[a-f0-9]{16}$/);
});
