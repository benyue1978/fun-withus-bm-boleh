import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";

test("LANG-FIX-01 portable contract checks", () => {
  const result = spawnSync(process.execPath, ["--test", "tests/lang-fix-01.test.mjs"], {
    encoding: "utf8", env: { ...process.env, VITEST: undefined, VITEST_WORKER_ID: undefined, VITEST_POOL_ID: undefined },
  });
  expect(result.status, result.stdout + result.stderr).toBe(0);
}, 60_000);
