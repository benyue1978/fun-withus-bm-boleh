import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test("four puzzle attempts expose recovery and announcement intents in a browser", async ({ page }) => {
  const manifest = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", "utf8"));
  await page.goto("http://127.0.0.1:4174/");
  const results = await page.evaluate(async (input) => {
    const path = "/src/domain/puzzle-attempt.ts";
    const api = await import(/* @vite-ignore */ path);
    const projection = await (await fetch("/content/offline-example-v1.json")).json();
    return ["01", "02", "03", "04"].map(n => {
      const puzzle = "edition-" + n + "-puzzle", step = "edition-" + n + "-step-1";
      const ctx = api.openAttemptContext(input, projection, puzzle, step);
      if (!ctx) throw new Error("Missing context");
      const routes = input.puzzles.find((p: { id: string }) => p.id === puzzle).steps[0].responseRoutes;
      const edit = (state: unknown, response: unknown) => api.transitionAttempt(ctx, state, { kind: "edit", draft: response }).state;
      const submit = (state: unknown, id: string) => api.transitionAttempt(ctx, state, {
        kind: "submit", id, submittedAtUtc: "2026-12-15T10:00:00Z",
      });
      const hint = api.transitionAttempt(ctx, api.initialAttempt(ctx), { kind: "hint" });
      const wrong = submit(edit(hint.state, routes[1].response), "attempt-wrong");
      const retry = api.transitionAttempt(ctx, wrong.state, { kind: "retry" });
      const right = submit(edit(retry.state, routes[0].response), "attempt-right");
      const resumed = api.resumeAttempt(ctx, JSON.parse(JSON.stringify(right.state)));
      const stale = structuredClone(right.state);
      stale.ref.puzzle.contentVersionId = "other-version";
      const unavailable = api.resumeAttempt(ctx, stale);
      const malformed = submit(edit(api.initialAttempt(ctx), { kind: "invalid" }), "attempt-invalid");
      const partial = submit(api.initialAttempt(ctx), "attempt-empty");
      return { hint: hint.effects[0].message, wrong: wrong.state.phase, right: right.state.phase,
        count: right.state.submissionCount, resumed: resumed.kind, focus: right.effects.at(-1).target,
        unavailable: unavailable.kind, malformed: malformed.state.phase,
        partial: partial.effects[0].message, announcement: right.effects[1].message };
    });
  }, manifest);
  expect(results).toEqual(Array.from({ length: 4 }, () => ({
    hint: "hint-1-shown", wrong: "rejected", right: "accepted", count: 2, resumed: "resumed", focus: "feedback",
    unavailable: "unavailable", malformed: "unmatched", partial: "input-incomplete", announcement: "accepted",
  })));
});
