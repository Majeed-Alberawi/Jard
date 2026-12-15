import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
const E2E_DB = "data/e2e.db";

/** E2E runs against its own throw-away database, never data/jard.db. */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, locale: "ar", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", testIgnore: /mobile\.spec\.ts/, use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: {
    command: `JARD_DB=${E2E_DB} npx tsx scripts/seed.ts --reset && JARD_DB=${E2E_DB} JARD_DIST=.next-e2e npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/api/overview`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
