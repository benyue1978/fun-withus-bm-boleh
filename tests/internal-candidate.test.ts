import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

describe("Internal candidate build", () => {
  it("verifies the pinned current candidate and every offline build asset", () => {
    const directory = mkdtempSync(join(tmpdir(), "bm-internal-candidate-"));
    const environment = { ...process.env, BM_BUILD_DIR: directory, BM_PACK_MODE: "local-assembled" };
    try {
      execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
        env: environment, stdio: "pipe", maxBuffer: 8 * 1024 * 1024,
      });
      const manifest = JSON.parse(readFileSync(join(directory, "offline-manifest.json"), "utf8")) as {
        packFormat: string; packVersion: string; packPath: string;
        files: { path: string; sha256: string }[];
      };
      expect(manifest.packFormat).toBe("learner-projection");
      expect(manifest.packVersion).toBe("1.3.2");
      expect(manifest.files.some(file => file.path === manifest.packPath)).toBe(true);
      for (const file of manifest.files) expect(sha256(readFileSync(join(directory, file.path)))).toBe(file.sha256);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }, 30_000);
});
