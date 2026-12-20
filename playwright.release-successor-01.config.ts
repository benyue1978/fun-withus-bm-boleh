import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  testMatch: "assembled-candidate.spec.ts",
  fullyParallel: true,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:4198", headless: true },
  webServer: {
    command: "BM_PACK_MODE=release-successor-01 BM_BUILD_DIR=node_modules/.cache/bm-release-successor-01-dist pnpm build && BM_PACK_MODE=release-successor-01 BM_BUILD_DIR=node_modules/.cache/bm-release-successor-01-dist pnpm exec vite preview --bypass-lock --host 127.0.0.1 --port 4198 --strictPort",
    url: "http://127.0.0.1:4198",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
