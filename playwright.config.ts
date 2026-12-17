import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:4173",
    headless: true,
  },
  webServer: [{
    command: "BM_PACK_MODE=unconfigured-test pnpm build && BM_PACK_MODE=unconfigured-test pnpm preview --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  }, {
    command: "BM_PACK_MODE=unconfigured-test pnpm dev --host 127.0.0.1 --port 4174 --strictPort",
    url: "http://127.0.0.1:4174",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  }, {
    command: "BM_PACK_MODE=synthetic-test BM_BUILD_DIR=node_modules/.cache/bm-pack01-dist pnpm exec vite build && BM_BUILD_DIR=node_modules/.cache/bm-pack01-dist pnpm exec vite preview --bypass-lock --host 127.0.0.1 --port 4187 --strictPort",
    url: "http://127.0.0.1:4187",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  }, {
    command: "BM_PACK_MODE=configured BM_BUILD_DIR=node_modules/.cache/bm-pack02-dist pnpm exec vite build && BM_PACK_MODE=configured BM_BUILD_DIR=node_modules/.cache/bm-pack02-dist pnpm exec vite preview --bypass-lock --host 127.0.0.1 --port 4188 --strictPort",
    url: "http://127.0.0.1:4188",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  }, {
    command: "BM_BUILD_DIR=node_modules/.cache/bm-pack06-dist pnpm exec vite build && BM_BUILD_DIR=node_modules/.cache/bm-pack06-dist pnpm exec vite preview --bypass-lock --host 127.0.0.1 --port 4189 --strictPort",
    url: "http://127.0.0.1:4189",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  }],
});
