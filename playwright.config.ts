import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:4300", trace: "retain-on-failure" },
  // CHROMIUM_PATH lets you reuse a browser you already have instead of `npx playwright install`.
  projects: [{
    name: "chromium",
    use: { ...devices["Desktop Chrome"], launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} },
  }],
  // Serves the production builds of the shell and both remotes (run `npm run build` first).
  webServer: [
    { command: "npm -w @mfe/shell run preview", url: "http://localhost:4300", reuseExistingServer: !process.env.CI },
    { command: "npm -w @mfe/campaigns run preview", url: "http://localhost:4301/mf-manifest.json", reuseExistingServer: !process.env.CI },
    { command: "npm -w @mfe/analytics run preview", url: "http://localhost:4302/mf-manifest.json", reuseExistingServer: !process.env.CI },
  ],
});
