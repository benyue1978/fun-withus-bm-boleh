import { defineConfig, devices } from "@playwright/test";

const build = "BM_PACK_MODE=synthetic-test BM_BUILD_DIR=node_modules/.cache/bm-pack01-dist";
export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "production-journey.spec.ts",
  fullyParallel: true,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:4187", headless: true },
  webServer: {
    command: `${build} pnpm build && ${build} pnpm preview --host 127.0.0.1 --port 4187 --strictPort`,
    url: "http://127.0.0.1:4187",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
