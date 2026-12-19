import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";

test.use({ baseURL: "http://127.0.0.1:4188" });

test("corrected stories expose contextual glosses and reopen offline", async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  const lessons = [
    { day: 56, glosses: [
      ["Berdasarkan pengalaman saya", "in my experience"],
      ["Bagaimana pula dengan awak", "what about you"],
      ["Boleh jelaskan", "could you explain"],
    ] },
    { day: 57, glosses: [
      ["minggu depan", "next week"],
      ["perlahan-lahan", "slowly"],
      ["pintu masuk", "entrance"],
      ["beg-beg", "bags"],
    ] },
    { day: 60, glosses: [
      ["lewat", "late"],
      ["lebih awal", "earlier"],
      ["Akibatnya", "as a result"],
      ["Dengan kata lain", "in other words"],
      ["bagasi", "luggage"],
      ["sukar", "difficult"],
    ] },
  ] as const;

  for (const { day, glosses } of lessons) {
    const label = `Lesson ${day}`;
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, `Open ${label}`);
    for (const step of stepsFor(day)) {
      await selectResponse(page, step);
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    const story = page.getByRole("region", { name: "Spark reading" });
    await expect(story).toBeVisible();
    for (const [surface, gloss] of glosses) {
      const highlight = story.locator("article > p").getByRole("button", { name: surface, exact: true }).first();
      await expect(highlight).toHaveAttribute("aria-disabled", "false");
      await highlight.focus();
      await expect(highlight).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(highlight).toHaveAttribute("aria-expanded", "true");
      await expect(story.locator("#spark-gloss p").last()).toHaveText(gloss);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    if (day === 60) {
      // The current contextual re-review accepted the previously uncertain span.
      const disagreement = story.locator("article > p").getByRole("button", { name: "Saya kurang bersetuju", exact: true });
      await expect(disagreement).toHaveCount(1);
      await expect(disagreement).toHaveAttribute("aria-disabled", "false");
      await disagreement.focus();
      await expect(disagreement).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(story.locator("#spark-gloss p").last()).toHaveText("I disagree politely");
      await page.setViewportSize({ width: 768, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(768);
      await context.setOffline(true);
      await page.reload();
      await expect(story).toBeVisible();
      const highlight = story.locator("article > p").getByRole("button", { name: "lebih awal", exact: true });
      await expect(highlight).toHaveAttribute("aria-disabled", "false");
      await highlight.focus();
      await expect(highlight).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(story.locator("#spark-gloss p").last()).toHaveText("earlier");
      await page.getByRole("button", { name: "Save to Pocket" }).click();
      await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Back to today" }).click();
      await page.getByRole("button", { name: "Pocket", exact: true }).click();
      await page.getByRole("button", { name: "Revisit story" }).first().click();
      await expect(story.getByRole("heading", { name: "A journey recap", exact: true })).toBeVisible();
      const revisited = story.locator("article > p").getByRole("button", { name: "lebih awal", exact: true });
      await expect(revisited).toHaveCount(1);
      if (await revisited.getAttribute("aria-expanded") !== "true") {
        await expect(revisited).toHaveAttribute("aria-disabled", "false");
        await revisited.focus();
        await expect(revisited).toBeFocused();
        await page.keyboard.press("Enter");
      }
      await expect(revisited).toHaveAttribute("aria-expanded", "true");
      await expect(story.locator("#spark-gloss p").last()).toHaveText("earlier");
      await context.setOffline(false);
    } else {
      await page.getByRole("button", { name: "Finish edition" }).click();
    }
  }
});
