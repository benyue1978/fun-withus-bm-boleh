import { expect, test } from "@playwright/test";

// Chromium normally disables BFCache under automation.
test.use({ channel: "chromium", launchOptions: { ignoreDefaultArgs: ["--disable-back-forward-cache"] } });

test("restored shell checks its cache and preserves the page when verification fails", async ({ page }) => {
  await page.goto("/smoke");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.evaluate(() => {
    window.addEventListener("pageshow", event => {
      if (event.persisted) (window as unknown as { restored: boolean }).restored = true;
    });
  });
  // Suspend the original document. A different window simulates cache loss
  // while the first document is in BFCache.
  const origin = new URL(page.url()).origin;
  await page.goto(origin + "/smoke?away=1");
  await page.evaluate(async () => {
    for (const name of await caches.keys()) if (name.startsWith("bm-boleh-shell-")) await caches.delete(name);
  });
  await page.goBack({ waitUntil: "commit" });
  await expect(page.locator("[data-learner-shell]")).toBeAttached();
  const restored = await page.evaluate(() => (window as unknown as { restored?: boolean }).restored === true);
  if (!restored) {
    // Browsers may evict BFCache under memory pressure. Still exercise the
    // persisted-pageshow handler, and record that this run used simulation.
    test.info().annotations.push({ type: "bfcache", description: "Browser evicted entry; simulated persisted pageshow." });
    await page.evaluate(async () => {
      for (const name of await caches.keys()) if (name.startsWith("bm-boleh-shell-")) await caches.delete(name);
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    });
  }
  await expect(page.getByRole("alert").filter({ hasText: "restored session could not be verified" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Check again" })).toBeVisible();
  await expect(page.locator("[data-learner-shell]")).toHaveAttribute("inert", "");
  await expect(page.locator("[data-learner-shell] h1")).toHaveText("BM Boleh PWA scaffold");
  await page.setViewportSize({ width: 320, height: 720 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  if (process.env.PWA_RESTORE_CAPTURE) await page.screenshot({ path: process.env.PWA_RESTORE_CAPTURE });
  for (const width of [768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.getByRole("button", { name: "Check again" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "restored session could not be verified" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
  await expect(page.locator("[data-learner-shell]")).not.toHaveAttribute("inert", "");
});
