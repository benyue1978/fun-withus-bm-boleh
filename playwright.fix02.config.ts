import { defineConfig, devices } from "@playwright/test";
const port = Number(process.env.FIX02_PORT ?? 4197);
export default defineConfig({
  testDir: "./tests/browser", testMatch: "fix02-compatibility.spec.ts",
  use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${port}`, headless: true },
  webServer: { command: `pnpm dev --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`, reuseExistingServer: false, timeout: 120_000 },
});
