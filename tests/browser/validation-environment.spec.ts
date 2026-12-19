import { expect, test } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";

async function availablePort() {
  const server = createServer();
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No TCP port");
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return address.port;
}

test("compiled local validation study supports consent, lesson, export and withdrawal", async ({ page }) => {
  test.setTimeout(120_000);
  const dir = await mkdtemp(path.join(tmpdir(), "bm-study-test-"));
  const candidate = JSON.parse(await readFile("content/local-assembled-candidate.json", "utf8")) as { sha256: string };
  const plan = path.join(dir, "plan.json");
  await writeFile(plan, JSON.stringify({
    approvalReference: "synthetic-test-only", candidateManifestSha256: candidate.sha256,
    protocolVersion: "test-v1", consentVersion: "pilot-v1", purpose: "Synthetic integration test",
    recipient: "Test recipient", retentionDeadline: "2099-01-01T00:00:00.000Z",
    supportContact: "Test support", withdrawalContact: "Test withdrawal",
  }));
  const port = await availablePort();
  const origin = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, ["scripts/serve-validation.mjs", "--port", String(port), "--plan", plan],
    { stdio: ["ignore", "pipe", "pipe"] });
  let output = "";
  child.stdout.on("data", chunk => { output += String(chunk); });
  child.stderr.on("data", chunk => { output += String(chunk); });
  try {
    await expect.poll(async () => {
      if (child.exitCode !== null) throw new Error("Launcher exited: " + output);
      try { return (await fetch(origin + "/study")).status; } catch { return 0; }
    }, { timeout: 90_000, intervals: [500, 1000] }).toBe(200);
    await page.goto(origin + "/study");
    await expect(page.getByRole("heading", { name: "Optional learning study" })).toBeVisible();
    const clientContainsReference = await page.evaluate(async () => {
      const scripts = Array.from(document.querySelectorAll<HTMLScriptElement>("script[src]"));
      const sources = await Promise.all(scripts.map(async script => (await fetch(script.src)).text()));
      return sources.some(source => source.includes("synthetic-test-only"));
    });
    expect(clientContainsReference).toBe(false);
    await page.getByLabel("Study code").fill("INVALID_code");
    await expect(page.getByRole("button", { name: "I agree to participate" })).toBeDisabled();
    await page.getByLabel("Study code").fill("study-integration");
    await page.getByLabel("I also agree to optional activity collection through day 30.").check();
    await page.getByRole("button", { name: "I agree to participate" }).click();
    await page.getByRole("button", { name: "Start lesson" }).click();
    await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
    await page.getByRole("button", { name: "Progress", exact: true }).click();
    await page.getByRole("button", { name: "Manage optional research" }).click();
    await page.getByRole("button", { name: "Export research file" }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Confirm research download" }).click();
    const download = await downloadPromise;
    const exported = JSON.parse(await readFile((await download.path())!, "utf8")) as {
      studyPseudonym: string; extendedConsent: { throughDay: number }; events: { type: string }[];
    };
    expect(exported.studyPseudonym).toBe("study-integration");
    expect(exported.extendedConsent.throughDay).toBe(30);
    await expect.poll(async () => exported.events.some(e => e.type === "edition-start")).toBe(true);
    await page.getByRole("button", { name: "Withdraw and delete local research" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Local research data deleted" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Export research file" })).toHaveCount(0);
  } finally {
    const exited = new Promise<void>(resolve => child.once("exit", () => resolve()));
    if (child.exitCode === null) { child.kill("SIGTERM"); await exited; }
    await rm(dir, { recursive: true, force: true });
  }
});
