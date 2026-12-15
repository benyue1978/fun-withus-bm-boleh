import console from "node:console";
import process from "node:process";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { createServer } from "vite";
import { buildEvaluationManifest } from "../../scripts/evaluation-manifest.mjs";
import { projectLearnerPack } from "../../scripts/learner-projection.mjs";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const pack = read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
const path = "content/drafts/cnt-07-puzzles-sparks.json", authored = read(path).puzzleInstances;
const old = pack.puzzleInstances.slice(7, 14);
pack.puzzleInstances.splice(7, 7, ...authored);
for (let i = 0; i < old.length; i++) {
  const version = pack.contentVersions.find(v => v.entityType === "puzzle" && v.entityId === old[i].id);
  if (!version) throw Error("Missing synthetic version");
  version.entityId = authored[i].id;
}
const manifest = buildEvaluationManifest(pack);
pack.contentVersions.find(v => v.entityType === "pack" && v.entityId === pack.packId).checksum = manifest.contentRef.checksum;
const projection = projectLearnerPack(pack);
const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
let checked = 0;
try {
  const { openAttemptContext } = await server.ssrLoadModule("/src/domain/puzzle-attempt.ts");
  const modules = await Promise.all(["SituationPuzzle", "WordFormMeaning", "SentenceOrderingPuzzle", "ContextExpressionPuzzle"]
    .map(name => server.ssrLoadModule("/src/components/" + name + ".tsx")));
  const names = ["SituationPuzzle", "WordFormMeaning", "SentenceOrderingPuzzle", "ContextExpressionPuzzle"];
  const kinds = ["situation-register.v1", "word-form-meaning.v1", "sentence-ordering.v1", "context-expression-matching.v1"];
  for (const puzzle of authored) for (const step of puzzle.steps) {
    const context = openAttemptContext(manifest, projection, puzzle.id, step.id);
    const i = kinds.indexOf(puzzle.templateRef.id);
    if (!context || i < 0) throw Error("Cannot bind " + step.id);
    const html = renderToStaticMarkup(createElement(modules[i][names[i]], {
      context, projection, createSubmission: () => ({ id: "test-attempt", submittedAtUtc: "2027-02-01T00:00:00Z" }),
      onCheckpoint: () => {}, onRecordAttempt: () => {}, onContinue: () => {}, onExit: () => {}
    }));
    const doc = new JSDOM(html).window.document;
    const question = [...doc.querySelectorAll("h2[lang]")].find(h => h.textContent === step.prompt);
    const scene = [...doc.querySelectorAll("div[lang]")].find(d => d.textContent.includes(puzzle.prompt));
    if (question?.getAttribute("lang") !== "ms-MY" || scene?.getAttribute("lang") !== "ms-MY")
      throw Error("Locale " + step.id);
    checked++;
  }
  const result = { result: "pass", renderedSteps: checked, locale: "ms-MY",
    draftSha256: createHash("sha256").update(readFileSync(path)).digest("hex"),
    scope: "Real component server rendering with synthetic binding. No qualified language or assistive-technology validation." };
  if (process.argv.includes("--write")) writeFileSync("artifacts/CNT-07/render-verification.json", JSON.stringify(result, null, 2) + "\n");
  console.log("Rendered", checked, "Malay steps");
} finally { await server.close(); }
