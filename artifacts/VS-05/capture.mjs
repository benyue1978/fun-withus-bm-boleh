import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const server = spawn("pnpm", ["exec", "vite", "--host", "127.0.0.1", "--port", "18767", "--strictPort"], { stdio: "ignore" });
const base = "http://127.0.0.1:18767/artifacts/VS-05/preview.html";
const out = new URL("./browser-2026-12-15/", import.meta.url);
let browser;
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch { /* starting */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error("Preview server unavailable");
  await mkdir(out, { recursive: true });
  browser = await chromium.launch();
  const entries = [];
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 1 });
    await page.goto(base);
    await page.getByLabel("Your reply").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const bytes = await page.screenshot({ fullPage: true });
    const name = "due-" + width + ".png";
    await writeFile(new URL(name, out), bytes);
    entries.push({ name, state: "first of five due, New York", viewport: [width, 844],
      sha256: createHash("sha256").update(bytes).digest("hex") });
    await page.close();
  }
  await writeFile(new URL("index.json", out), JSON.stringify({ date: "2026-12-15", browser: "Chromium " + browser.version(), entries }, null, 2) + "\n");
} finally { if (browser) await browser.close(); server.kill(); }
