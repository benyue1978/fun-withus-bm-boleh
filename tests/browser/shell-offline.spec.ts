import { expect, test } from "@playwright/test";

test("unconfigured learner entry offers recovery and keeps smoke separate", async ({ page }) => {
  for (const path of ["/", "/learn", "/learn/puzzle"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Route unavailable" })).toBeVisible();
    await expect(page.getByRole("alert")).toContainText("try again");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: "Route unavailable" })).toBeVisible();
  }
  await page.goto("/smoke");
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
});

test("loads the versioned neutral shell and content fixture after an offline reload", async ({ page, context }) => {
  await page.goto("/smoke");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  const values = page.locator("dd");
  const buildId = (await values.nth(0).textContent())?.trim();
  const packVersion = (await values.nth(1).textContent())?.trim();
  expect(buildId).toBeTruthy();
  expect(packVersion).toBe("smoke-pack-1");

  const cacheNames = await page.evaluate(() => caches.keys());
  const cacheName = cacheNames.find(name => name.startsWith(`bm-boleh-shell-${buildId}-${packVersion}-`));
  expect(cacheName).toBeTruthy();
  const cachedPaths = await page.evaluate(async (cacheName) => {
    const cache = await caches.open(cacheName!);
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  }, cacheName);
  expect(cachedPaths).toContain("/");
  expect(cachedPaths).toContain("/content/smoke-pack/smoke-pack-1.json");
  expect(cachedPaths).toContain("/icons/app-icon.svg");
  expect(cachedPaths.some((path) => path.startsWith("/assets/") && path.endsWith(".js"))).toBe(true);
  expect(cachedPaths.some((path) => path.startsWith("/assets/") && path.endsWith(".css"))).toBe(true);

  const pageText = await page.locator("body").innerText();
  expect(pageText).not.toMatch(/\b(?:draft|agent-review-pending|agent-reviewed|release-eligible|released)\b/i);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
  await expect(page.getByText(packVersion!)).toBeVisible();

  const cachedPack = await page.evaluate(async () => {
    const response = await fetch("/content/smoke-pack/smoke-pack-1.json");
    return response.json();
  });
  expect(cachedPack).toMatchObject({ id: "smoke-pack", version: "smoke-pack-1" });

  const cachedIcon = await page.evaluate(async () => {
    const response = await fetch("/icons/app-icon.svg");
    return { ok: response.ok, contentType: response.headers.get("content-type"), body: await response.text() };
  });
  expect(cachedIcon.ok).toBe(true);
  expect(cachedIcon.contentType).toContain("image/svg+xml");
  expect(cachedIcon.body).toContain("<svg");
});

test("keeps the online shell usable when service worker registration is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { register: () => Promise.reject(new Error("registration unavailable")) },
    });
  });

  await page.goto("/smoke");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
});
