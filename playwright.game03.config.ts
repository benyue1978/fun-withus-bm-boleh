import { defineConfig, devices } from "@playwright/test";
const port = Number(process.env.GAME03_PORT ?? 4293);
export default defineConfig({ testDir: "./tests/browser", testMatch: "challenge-route.spec.ts",
  use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${port}`, headless: true },
  webServer: { command: `BM_PACK_MODE=unconfigured-test pnpm exec vite --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`, reuseExistingServer: false, timeout: 120000 } });
