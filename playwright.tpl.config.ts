import { defineConfig, devices } from "@playwright/test";

// Isolated template review server for local evidence capture.
export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "template-situation.spec.ts",
  use: { ...devices["Desktop Chrome"], headless: true },
  webServer: {
    command: "pnpm dev --host 127.0.0.1 --port 4274 --strictPort",
    url: "http://127.0.0.1:4274",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
