import { openArchiveLesson } from "./archive-helpers";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const data = JSON.parse(readFileSync("content/dialogue-practice.v1.json", "utf8")) as {
  lessons: { editionId: string; nodes: { id: string; choices: { text: string; feedback: string; next: string | null; accepted: boolean }[] }[] }[];
};
test.use({ baseURL: "http://127.0.0.1:4189" });
for (const item of [{ id: "l01", width: 320, route: 0 }, { id: "l01", width: 390, route: 0 },
  { id: "l29", width: 768, route: 1 }, { id: "l29", width: 1280, route: 1 }, { id: "l29", width: 1440, route: 1 }]) {
  test(`branching dialogue ${item.id} at ${item.width}px works with keyboard offline`, async ({ page, context }) => {
    const lesson = data.lessons.find(l => l.editionId === item.id)!;
    const start = lesson.nodes.find(n => n.id === "start")!;
    const valid = start.choices.filter(c => c.accepted);
    const wrong = start.choices.find(c => !c.accepted)!;
    const next = lesson.nodes.find(n => n.id === valid[item.route].next)!;
    await page.setViewportSize({ width: item.width, height: 900 });
    await page.goto("/");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, `Open Lesson ${item.id.slice(1)}`);
    const summary = page.getByText("Optional dialogue practice");
    await summary.focus(); await page.keyboard.press("Enter");
    await page.getByLabel(wrong.text, { exact: true }).focus(); await page.keyboard.press("Space");
    const check = page.getByRole("button", { name: "Check response" });
    await check.focus(); await page.keyboard.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: wrong.feedback })).toBeVisible();
    await expect(check).toBeFocused();
    await page.getByLabel(valid[item.route].text, { exact: true }).check();
    await check.focus(); await page.keyboard.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: valid[item.route].feedback })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue dialogue" })).toBeFocused();
    if (process.env.GAME05_CAPTURE === "1") {
      await mkdir("artifacts/GAME-05/captures", { recursive: true });
      await page.screenshot({ path: `artifacts/GAME-05/captures/${item.id}.png`, fullPage: true, animations: "disabled" });
    }
    await context.setOffline(true);
    const proceed = page.getByRole("button", { name: "Continue dialogue" });
    await proceed.focus(); await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Conversation" })).toBeFocused();
    await page.getByLabel(next.choices.find(c => c.accepted)!.text, { exact: true }).check();
    await page.getByRole("button", { name: "Check response" }).click();
    await page.getByRole("button", { name: "Continue dialogue" }).click();
    await expect(page.getByRole("heading", { name: "Dialogue complete" })).toBeFocused();
    await expect(page.getByText("Step 1 of 8")).toBeVisible();
  });
}
