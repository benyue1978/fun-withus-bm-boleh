import { defineConfig, devices } from "@playwright/test";
const port = Number(process.env.QA03_PORT ?? 4196);
process.env.QA03_BASE_URL ??= "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "./tests/browser", testMatch: "qa03-cross-template.spec.ts",
  use: { ...devices["Desktop Chrome"], headless: true },
  webServer: { command: `pnpm dev --host 127.0.0.1 --port ${port} --strictPort`,
    url: "http://127.0.0.1:" + port, reuseExistingServer: false, timeout: 120_000 },
});
