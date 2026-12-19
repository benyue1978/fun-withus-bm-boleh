import { execFileSync } from "node:child_process";
import { test } from "vitest";

test("LANG-FIX-01 portable contract checks", () => {
  execFileSync(process.execPath, ["--test", "tests/lang-fix-01.test.mjs"], { stdio: "pipe" });
}, 30_000);
