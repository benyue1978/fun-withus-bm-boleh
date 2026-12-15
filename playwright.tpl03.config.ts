import { defineConfig, devices } from "@playwright/test";
const port = Number(process.env.TPL03_PORT ?? 4283);
export default defineConfig({ testDir: "./tests/browser", testMatch: "template-sentence-order.spec.ts",
  use: { ...devices["Desktop Chrome"], headless: true },
  webServer: { command: `pnpm exec vite --config vite.tpl03.config.ts --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`, reuseExistingServer: false, timeout: 120000 } });
