import { defineConfig, devices } from "@playwright/test";

/**
 * Canvas screenshots (not a test suite): captures the real built screens for the PO's design canvas against the
 * in-memory Supabase mock (e2e-auth/mock-supabase.mjs). Mock data only; nothing touches production.
 * Build first with `npm run build:auth-test`, then `npx playwright test -c playwright.canvas.config.ts`.
 * Output: canvas-screens/*.png + canvas-screens/index.json. Not part of `npm run qa`.
 */
const glArgs = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
export default defineConfig({
  testDir: "e2e-canvas",
  timeout: 600_000,
  expect: { timeout: 15_000 },
  workers: 1, // shared mock state
  reporter: [["list"]],
  use: { baseURL: "http://localhost:3500", trace: "off", actionTimeout: 20_000, navigationTimeout: 30_000, launchOptions: { args: glArgs } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, launchOptions: { args: glArgs } } },
    { name: "phone", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium", deviceScaleFactor: 2, launchOptions: { args: glArgs } } },
  ],
  webServer: [
    { command: "node e2e-auth/mock-supabase.mjs 54321", port: 54321, reuseExistingServer: false },
    { command: "node scripts/serve-static.mjs out-auth 3500", port: 3500, reuseExistingServer: false },
  ],
});
