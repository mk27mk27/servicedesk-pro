const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 30000,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: process.env.APP_BASE_URL || "http://127.0.0.1:4173",
    trace: "retain-on-failure"
  },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { browserName: "chromium", viewport: { width: 768, height: 1024 } } },
    { name: "mobile", use: { browserName: "chromium", viewport: { width: 375, height: 667 }, isMobile: true } }
  ],
  webServer: process.env.APP_BASE_URL
    ? undefined
    : {
        command: "python3 -m http.server 4173",
        url: "http://127.0.0.1:4173",
        reuseExistingServer: true
      }
});
