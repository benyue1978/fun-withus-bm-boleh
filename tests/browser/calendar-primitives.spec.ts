import { expect, test } from "@playwright/test";

test("calendar uses pinned rules in a browser with a different device zone", async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: "Pacific/Honolulu" });
  const page = await context.newPage();
  try {
    await page.goto("http://127.0.0.1:4174/");
    const result = await page.evaluate(async () => {
      const modulePath = "/src/domain/calendar.ts";
      const calendar = await import(/* @vite-ignore */ modulePath);
      return {
        midnight: calendar.localDateTimeAt("2026-01-02T16:00:00Z", "Asia/Kuala_Lumpur", calendar.TIME_ZONE_RULES_VERSION),
        gap: calendar.resolveWallTime("2025-03-09", "02:30", "America/New_York", calendar.TIME_ZONE_RULES_VERSION),
        fold: calendar.resolveWallTime("2025-11-02", "01:30", "America/New_York", calendar.TIME_ZONE_RULES_VERSION),
      };
    });
    expect(result.midnight).toMatchObject({ localDate: "2026-01-03", localTime: "00:00:00.000" });
    expect(result.gap).toMatchObject({ instantUtc: "2025-03-09T07:00:00.000Z", resolution: "gap-forward", rulesVersion: "iana-2026f" });
    expect(result.fold).toMatchObject({ instantUtc: "2025-11-02T05:30:00.000Z", resolution: "fold-earlier" });
  } finally {
    await context.close();
  }
});
