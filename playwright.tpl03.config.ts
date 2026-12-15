import { defineConfig, devices } from "@playwright/test";
export default defineConfig({ testDir: "./tests/browser", testMatch: "template-sentence-order.spec.ts",
  use: { ...devices["Desktop Chrome"], headless: true },
  webServer: { command: "pnpm exec vite --config vite.tpl03.config.ts --host 127.0.0.1 --port 4283 --strictPort",
    url: "http://127.0.0.1:4283", reuseExistingServer: false, timeout: 120000 } });
