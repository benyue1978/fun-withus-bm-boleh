import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = fileURLToPath(new URL("./captures/", import.meta.url));
const port = 18770;
const server = spawn("node", ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
  { cwd: root, stdio: "ignore" });
let browser;
try {
  const url = "http://127.0.0.1:" + port;
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url + "/learn")).ok) { ready = true; break; } } catch { /* wait for Vite */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error("Vite did not start");
  mkdirSync(output, { recursive: true });
  browser = await chromium.launch();
  const captures = [];
  for (const width of [320, 390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2027-02-01T00:00:00Z"));
    await page.goto(url + "/learn");
    await page.getByRole("button", { name: "Start today’s route" }).click();
    await page.locator('input[value="edition-01-step-1-option-a"]').check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("heading", { name: "That fits the situation" }).waitFor();
    await page.getByRole("button", { name: "Today", exact: true }).click();
    await page.clock.setFixedTime(new Date("2027-02-01T21:00:00Z"));
    await page.getByRole("button", { name: "Review due words" }).click();
    await page.getByRole("heading", { name: "A word in a new setting" }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const capture = async state => {
      const file = width + "-" + state + ".png";
      await page.screenshot({ path: output + file, fullPage: true, animations: "disabled" });
      captures.push({ width, height: 900, state, file: "captures/" + file });
    };
    await capture("due");
    if (width === 390 || width === 1440) {
      await page.getByLabel("Your reply").fill("A different synthetic reply");
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("heading", { name: "Compare your reply" }).waitFor();
      await capture("self-check");
      await page.getByRole("button", { name: "Edit reply" }).click();
      await page.getByRole("button", { name: "Defer today" }).click();
      await page.getByRole("heading", { name: "Review deferred" }).waitFor();
      await capture("deferred");
      await page.getByRole("button", { name: "Continue" }).click();
      await page.getByRole("heading", { name: "No reviews due" }).waitFor();
      await capture("empty");
    }
    await context.close();
  }
  writeFileSync(output + "../capture-index.json", JSON.stringify({
    fixture: "synthetic conformance pack", clockUtc: "2027-02-01T21:00:00Z",
    timezone: "Asia/Kuala_Lumpur", reducedMotion: true, captures,
  }, null, 2) + "\n");
} finally {
  if (browser) await browser.close();
  server.kill();
}
