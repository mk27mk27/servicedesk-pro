const { defineConfig } = require("@playwright/test");
const externalBaseURL = process.env.BASE_URL;

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 30000,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: externalBaseURL || "http://127.0.0.1:4173",
    trace: "retain-on-failure"
  },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { browserName: "chromium", viewport: { width: 768, height: 1024 } } },
    { name: "mobile", use: { browserName: "chromium", viewport: { width: 375, height: 667 }, isMobile: true } }
  ],
  webServer: externalBaseURL ? undefined : {
    command: "node scripts/static-server.js --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true
  }
});
