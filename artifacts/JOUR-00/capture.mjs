import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const output = fileURLToPath(new URL("./captures/", import.meta.url));
const port = 4198;
const server = spawn("node", ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
  { cwd: root, stdio: "ignore" });
let browser;
try {
  const url = "http://127.0.0.1:" + port;
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error("Vite exited");
    try { if ((await fetch(url + "/learn")).ok) { ready = true; break; } } catch { /* wait */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error("Vite did not start");
  mkdirSync(output, { recursive: true });
  browser = await chromium.launch();
  const captures = [];
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2027-01-31T16:00:00Z"));
    await page.goto(url + "/learn/puzzle");
    await page.getByRole("radio").first().waitFor();
    await page.evaluate(async () => {
      const storePath = "/src/learner/edition-open.ts";
      const domainPath = "/src/domain/edition-progress.ts";
      const { EditionOpenStore } = await import(storePath);
      const { EditionOpenPending } = await import(domainPath);
      const original = EditionOpenStore.prototype.open;
      let fail = true;
      EditionOpenStore.prototype.open = async function (...args) {
        if (fail) { fail = false; throw new EditionOpenPending("memory-only"); }
        return original.apply(this, args);
      };
    });
    for (let step = 1; step <= 5; step++) {
      await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("button", { name: "Continue" }).click();
    }
    await page.getByRole("button", { name: "Retry story progress" }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const capture = async state => {
      const file = width + "-" + state + ".png";
      await page.screenshot({ path: output + file, fullPage: true, animations: "disabled" });
      captures.push({ width, height: 900, state, file: "captures/" + file });
    };
    await capture("open-failed");
    await page.getByRole("button", { name: "Retry story progress" }).click();
    await page.getByRole("button", { name: "Finish edition" }).waitFor({ state: "visible" });
    await page.waitForFunction(() => !Array.from(document.querySelectorAll("button")).find(b => b.textContent === "Finish edition")?.disabled);
    await capture("open-recovered");
    await context.close();
  }
  writeFileSync(output + "../capture-index.json", JSON.stringify({
    fixture: "synthetic conformance pack", clockUtc: "2027-01-31T16:00:00Z",
    reducedMotion: true, injection: "First EditionOpenStore.open rejects with EditionOpenPending(memory-only); retry uses the real store.", captures,
  }, null, 2) + "\n");
} finally {
  if (browser) await browser.close();
  server.kill();
}
