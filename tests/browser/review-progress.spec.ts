import { expect, test } from "@playwright/test";
import { reviewFixture, reviewProfile } from "../review-progress-fixtures";
import type {} from "./progress-harness";

const url = "http://127.0.0.1:4174/tests/browser/progress-harness.html";

test("review transitions recover, remain due after clock rollback, and transfer without duplication", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async ({ records, profile }) => {
    const h = window.progressHarness;
    const action = (index: number) => ({ id: "action-" + index, profileId: profile.id,
      occurredAt: records[index].clock.nowUtc, kind: "record-review" as const, review: records[index] });
    await h.open("review-source", ["during-commit"]);
    await h.repo.initializeProfile(profile);
    const pending = await h.repo.recordReview(action(0));
    const before = await h.repo.readReviewHeads(profile.id);
    await h.open("review-source");
    const recovered = await h.repo.recoverPendingActions();
    const retry = await h.repo.retryAction(recovered[0].id);
    const defer = await h.repo.recordReview(action(1));
    const answered = await h.repo.recordReview(action(2));
    const repeated = await h.repo.recordReview(action(2));
    const advanced = await h.repo.observeReviewClock(profile.id, "2026-01-10T00:00:00Z");
    await h.open("review-source");
    const rollback = await h.repo.observeReviewClock(profile.id, "2026-01-01T00:00:00Z");
    const exported = await h.repo.exportProgress(profile.id, "2026-01-10T00:00:00Z");
    await h.open("review-destination");
    const imported = await h.repo.applyImport(await h.repo.previewImport(exported.file));
    const again = await h.repo.applyImport(await h.repo.previewImport(exported.file));
    return { pending: pending.kind, before: before.length, recovered: recovered.length, retry: retry.kind,
      defer: defer.kind, answered: answered.kind, repeated: repeated.kind,
      highWater: advanced.lastObservedNowUtc, rollback: rollback.lastObservedNowUtc,
      version: exported.file.formatVersion, records: exported.file.reviewRecords?.length,
      imported: imported.entries.map(x => x.disposition), again: again.entries.map(x => x.disposition),
      heads: await h.repo.readReviewHeads(profile.id) };
  }, { records: reviewFixture(), profile: reviewProfile });
  expect(result).toMatchObject({ pending: "journaled-pending", before: 0, recovered: 1, retry: "persisted",
    defer: "persisted", answered: "persisted", repeated: "persisted", highWater: "2026-01-10T00:00:00.000Z",
    rollback: "2026-01-10T00:00:00.000Z", version: "1.1.0", records: 3 });
  expect(result.imported).toEqual(["addition", "addition", "addition", "addition"]);
  expect(result.again).toEqual(["duplicate", "duplicate", "duplicate", "duplicate"]);
  expect(result.heads).toMatchObject([{ lastEventId: "review-event-3", schedule: { stage: 2 } }]);
});

test("conflicting review writers cannot fork a target or poison the journal", async ({ page, context }) => {
  const second = await context.newPage();
  await Promise.all([page.goto(url), second.goto(url)]);
  await Promise.all([page.waitForFunction(() => !!window.progressHarness), second.waitForFunction(() => !!window.progressHarness)]);
  const [first] = reviewFixture();
  await page.evaluate(async profile => {
    const h = window.progressHarness;
    await h.open("review-race");
    await h.repo.initializeProfile(profile);
  }, reviewProfile);
  const results = await Promise.all([page, second].map((tab, i) => tab.evaluate(async ({ record, index }) => {
    const h = window.progressHarness;
    await h.open("review-race");
    const review = structuredClone(record);
    if (index) { review.id = "other-event"; review.event.eventId = "other-event"; }
    try {
      return (await h.repo.stageAction({ id: "race-" + index, profileId: review.profileId,
        occurredAt: review.clock.nowUtc, kind: "record-review", review })).kind;
    } catch (e) { return (e as Error).name; }
  }, { record: first, index: i })));
  expect(results.sort()).toEqual(["ActionConflict", "journaled-pending"]);
  expect(await page.evaluate(async () => (await window.progressHarness.repo.recoverPendingActions()).length)).toBe(1);
  await second.close();
});

test("a stale review transition is rejected before journaling and pending reviews block import", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async ({ records, profile }) => {
    const h = window.progressHarness;
    await h.open("review-stale");
    await h.repo.initializeProfile(profile);
    const make = (index: number) => ({ id: "action-" + index, profileId: profile.id,
      occurredAt: records[index].clock.nowUtc, kind: "record-review" as const, review: records[index] });
    let stale = "";
    try { await h.repo.recordReview(make(1)); } catch (e) { stale = (e as Error).name; }
    await h.repo.stageAction(make(0));
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.1.0", exportedAt: profile.createdAt,
      profile: { ...profile, lastObservedNowUtc: records[2].event.effectiveNowUtc }, attempts: [], savedTargets: [], reviewRecords: records };
    const preview = await h.repo.previewImport(file);
    const report = await h.repo.applyImport(preview);
    const pending = await h.repo.recoverPendingActions();
    return { stale, reviews: report.entries.filter(x => x.collection === "reviewRecords").map(x => x.disposition),
      pending: pending.length, heads: (await h.repo.readReviewHeads(profile.id)).length };
  }, { records: reviewFixture(), profile: reviewProfile });
  expect(result).toEqual({ stale: "ActionConflict", reviews: ["conflict", "conflict", "conflict"], pending: 1, heads: 0 });
});
