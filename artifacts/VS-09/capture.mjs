import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = fileURLToPath(new URL("./captures/", import.meta.url));
const port = 18771;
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
    await page.clock.setFixedTime(new Date("2027-01-31T16:00:00Z"));
    await page.goto(url + "/learn");
    await page.getByRole("button", { name: "Start today’s route" }).click();
    await page.getByRole("radio").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const capture = async state => {
      const file = width + "-" + state + ".png";
      await page.screenshot({ path: output + file, fullPage: true, animations: "disabled" });
      captures.push({ width, height: 900, state, file: "captures/" + file });
    };
    await capture("initial");
    if (width === 390 || width === 1440) {
      await page.getByRole("button", { name: "Show hint" }).click();
      await page.getByText("Hint 1 of 2", { exact: true }).waitFor();
      await page.getByRole("radio").nth(1).check();
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("heading", { name: "Try again" }).waitFor();
      await capture("rejected");
      await page.reload();
      await page.getByRole("heading", { name: "Try again" }).waitFor();
      await capture("resumed");
      await page.getByRole("button", { name: "Retry", exact: true }).click();
      await page.getByRole("radio").first().check();
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("heading", { name: "That fits the situation" }).waitFor();
      await capture("accepted");
    }
    await context.close();
  }
  writeFileSync(output + "../capture-index.json", JSON.stringify({
    fixture: "synthetic conformance pack", clockUtc: "2027-01-31T16:00:00Z",
    timezone: "Asia/Kuala_Lumpur", reducedMotion: true, captures,
  }, null, 2) + "\n");
} finally {
  if (browser) await browser.close();
  server.kill();
}
