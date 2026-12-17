import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LessonWarmup, resolveLessonWarmup } from "../src/components/LessonWarmup";
import { openAttemptContext } from "../src/domain/runtime-puzzle-attempt";

afterEach(cleanup);
const read = (name: string) => JSON.parse(readFileSync("artifacts/PACK-04/candidate/" + name + ".json", "utf8"));
const projection = read("learnerProjection");
const manifest = read("evaluationManifest");
function bound(id: string) {
  const edition = projection.editions.find((e: { id: string }) => e.id === id);
  const puzzle = projection.puzzles.find((p: { id: string }) => p.id === edition.puzzleInstanceId);
  const context = openAttemptContext(manifest, projection, puzzle.id, puzzle.steps[0].id);
  return { puzzle, context };
}

it("uses the preceding lesson at daily and arc boundaries, with an introductory fallback", () => {
  const intro = bound("l01");
  const introStep = intro.puzzle.steps[0];
  const introPrompt = projection.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string; transferContext: string }) =>
    p.targetId === introStep.targetId && p.introducedByEditionId === "l01" && p.transferContext !== introStep.prompt);
  expect(resolveLessonWarmup(projection, intro.context, "l01")).toEqual({
    kind: "intro", context: introPrompt.transferContext, contextLocale: intro.puzzle.authoringLocale,
  });
  expect(resolveLessonWarmup({ ...projection, reviewPrompts: [] }, intro.context, "l01")).toBeNull();
  for (const [id, prior, ordinals] of [
    ["l02", "l01", [1]], ["l08", "l07", [1, 2, 3, 4, 5, 6, 7]], ["l50", "l49", [43, 44, 45, 46, 47, 48, 49]],
  ] as const) {
    const { puzzle } = bound(prior as string);
    const target = projection.targets.find((t: { id: string }) => t.id === puzzle.steps[0].targetId);
    const prompt = projection.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string }) => p.targetId === target.id && p.introducedByEditionId === prior);
    expect(resolveLessonWarmup(projection, bound(id as string).context, id as string)).toMatchObject({
      kind: "prerequisite", form: target.forms[0], context: prompt.transferContext, lessons: [...ordinals],
      exampleLesson: Number(prior.slice(1)),
    });
  }
});

it("reuses referenced daily targets for synthesis", () => {
  const { puzzle, context } = bound("l60");
  const target = projection.targets.find((t: { id: string }) => t.id === puzzle.steps[0].targetId);
  const value = resolveLessonWarmup(projection, context, "l60");
  expect(value).toMatchObject({ kind: "prerequisite", form: target.forms[0], lessons: [50, 51, 52, 53, 54, 55, 56, 40] });
});

it("fails closed for stale or mismatched versions, editions and later steps", () => {
  const { puzzle, context } = bound("l02");
  expect(resolveLessonWarmup(projection, null, "l02")).toBeNull();
  expect(resolveLessonWarmup(projection, { ref: {} } as never, "l02")).toBeNull();
  expect(resolveLessonWarmup(projection, { ref: { pack: {} } } as never, "l02")).toBeNull();
  expect(resolveLessonWarmup(projection, context, "l03")).toBeNull();
  expect(resolveLessonWarmup({ ...projection, contentVersionRef: { ...projection.contentVersionRef, checksum: "0".repeat(64) } }, context, "l02")).toBeNull();
  expect(resolveLessonWarmup({ ...projection, targets: [] }, context, "l02")).toBeNull();
  const second = openAttemptContext(manifest, projection, puzzle.id, puzzle.steps[1].id);
  expect(resolveLessonWarmup(projection, second, "l02")).toBeNull();
});

it("keeps preparation optional and provides a route back without submitting", () => {
  const value = resolveLessonWarmup(projection, bound("l02").context, "l02")!;
  const onReturn = vi.fn();
  render(<LessonWarmup value={value} onReturn={onReturn} />);
  const summary = screen.getByText("Optional warm-up");
  const details = summary.closest("details")!;
  expect(details.open).toBe(false);
  fireEvent.click(summary);
  expect(details.open).toBe(true);
  if (value.kind !== "prerequisite") throw Error("Expected prerequisite");
  expect(screen.getByText(value.form)).toHaveAttribute("lang", value.learningLocale);
  expect(screen.getByText(value.context)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Return to route" }));
  expect(onReturn).toHaveBeenCalledOnce();
});

it("resolves a version-bound warm-up for every real edition", () => {
  for (const edition of projection.editions as { id: string }[]) {
    const { context } = bound(edition.id);
    const warmup = resolveLessonWarmup(projection, context, edition.id);
    expect(warmup, edition.id).not.toBeNull();
    if (warmup?.kind === "prerequisite") {
      expect(warmup.lessons.length, edition.id).toBeGreaterThan(0);
      expect(warmup.context.length, edition.id).toBeGreaterThan(0);
    }
  }
}, 30_000);
