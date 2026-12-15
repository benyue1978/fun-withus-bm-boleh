import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/browser", testMatch: "template-context.spec.ts",
  use: { ...devices["Desktop Chrome"], headless: true },
  webServer: { command: "pnpm dev --host 127.0.0.1 --port 4199 --strictPort", url: "http://127.0.0.1:4199", reuseExistingServer: false, timeout: 120_000 },
});
