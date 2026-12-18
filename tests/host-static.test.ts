import { execFileSync } from "node:child_process";
import process from "node:process";
import { expect, it } from "vitest";

it("keeps Vercel deep links, cache rules and production guards bounded", () => {
  const output = execFileSync(process.execPath, ["artifacts/HOST-04/verify.mjs", "--config-only"], {
    encoding: "utf8",
  });
  expect(JSON.parse(output)).toMatchObject({ status: "pass", explicitRoutes: 13, automaticGitDeployments: false });
});
