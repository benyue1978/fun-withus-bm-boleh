import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

describe("Internal candidate build", () => {
  it("verifies the real candidate gate and every offline build asset", () => {
    const directory = mkdtempSync(join(tmpdir(), "bm-internal-candidate-"));
    const environment = { ...process.env, BM_BUILD_DIR: directory, BM_PACK_MODE: "configured" };
    try {
      execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
        env: environment, stdio: "pipe", maxBuffer: 8 * 1024 * 1024,
      });
      const output = execFileSync(process.execPath, ["artifacts/PACK-02/verify.mjs", "--dist"], {
        env: environment, encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
      });
      expect(JSON.parse(output)).toMatchObject({
        status: "pass", publicRelease: "blocked", distVerified: true,
      });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }, 30_000);
});
