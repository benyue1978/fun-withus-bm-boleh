import assert from "node:assert/strict";
import process from "node:process";
import console from "node:console";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { typedResponseIdentity } from "../../src/domain/response-evaluator.ts";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const hash = p => createHash("sha256").update(readFileSync(p)).digest("hex");
const paths = ["public/content/offline-example-v1.json",
  "content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json"];
const projection = read(paths[0]), evaluator = read(paths[1]);
assert.equal(projection.contentVersionRef.checksum, evaluator.contentRef.checksum);
const targets = new Set(projection.targets.map(t => t.id));
const templates = {}, dates = [];
let steps = 0, routes = 0;
for (const edition of projection.editions) {
  const puzzle = projection.puzzles.find(p => p.id === edition.puzzleInstanceId);
  const manifest = evaluator.puzzles.find(p => p.id === puzzle?.id);
  assert(puzzle && manifest && puzzle.editionId === edition.id);
  assert.deepEqual(puzzle.templateRef, manifest.templateRef);
  assert.equal(puzzle.steps.length, 5);
  templates[puzzle.templateRef.id] = (templates[puzzle.templateRef.id] ?? 0) + 1;
  dates.push(edition.releaseLocalDate);
  for (const [index, step] of puzzle.steps.entries()) {
    assert.equal(step.sequence, index + 1);
    assert(targets.has(step.targetId));
    assert(projection.reviewPrompts.some(p => p.targetId === step.targetId));
    assert.deepEqual(step.hints.map(h => h.level), [1, 2]);
    assert(step.hints.every(h => h.locale === puzzle.learningLocale));
    const responses = manifest.steps.find(s => s.id === step.id).responseRoutes;
    assert(responses.some(r => r.outcome === "accepted") && responses.some(r => r.outcome === "rejected"));
    const identities = responses.map(r => typedResponseIdentity(r.response));
    assert(identities.every(Boolean) && new Set(identities).size === identities.length);
    for (const response of responses)
      assert(step.feedbackMessages.some(m => m.id === response.feedbackRefId && m.locale === puzzle.learningLocale));
    routes += responses.length; steps++;
  }
}
assert.equal(projection.editionReleaseLocalTime, "00:00");
assert.equal(projection.editionTimezone, "Asia/Kuala_Lumpur");
for (let i = 1; i < dates.length; i++)
  assert.equal(Date.parse(dates[i]) - Date.parse(dates[i-1]), 86_400_000);
assert.equal(steps, 150);
assert.equal(Object.keys(templates).length, 4);
const result = {result:"pass", sourceRevision:"2b31e4868f26f852caa08d35bef59ccc7f570060",
  inputs:paths.map(path => ({path,sha256:hash(path)})), editions:dates.length, steps,
  routes, templates, firstRelease:dates[0], lastRelease:dates.at(-1),
  timeZone:projection.editionTimezone, releaseLocalTime:projection.editionReleaseLocalTime,
  limits:"Synthetic graph and evaluator references only; semantic accuracy and real learner outcomes remain unverified."};
if (process.argv.includes("--write")) writeFileSync("artifacts/QA-03/static-verification.json", JSON.stringify(result,null,2)+"\n");
console.log("Verified", steps, "steps and", routes, "typed routes across", Object.keys(templates).length, "templates");
