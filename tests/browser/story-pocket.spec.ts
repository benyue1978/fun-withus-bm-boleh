import { expect, test } from "@playwright/test";

test("earlier highlight saves and revisits in Pocket while offline", async ({ page, context }) => {
  await page.goto("http://127.0.0.1:4174/tests/browser/story-pocket.html");
  await expect(page.getByRole("heading", { name: "At the morning stall" })).toBeVisible();
  await page.getByRole("button", { name: "Penjual" }).first().click();
  await expect(page.getByText("seller", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page.getByRole("heading", { name: "Penjual" })).toBeVisible();
  await page.getByRole("button", { name: "Revisit story" }).click();
  await expect(page.getByRole("heading", { name: "At the morning stall" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
  await page.getByRole("button", { name: "Penjual" }).first().click();
  await expect(page.getByText("seller", { exact: true })).toBeVisible();
});
