import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { createServer } from "vite";
import { buildEvaluationManifest } from "../../scripts/evaluation-manifest.mjs";
import { projectLearnerPack } from "../../scripts/learner-projection.mjs";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const fixture = read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
const authored = read("content/drafts/cnt-03-puzzles-transfer.json").puzzleInstances;
// A renderer-only test harness. The remaining synthetic pack records are not a release pack.
fixture.puzzleInstances.splice(0, authored.length, ...authored);
const manifest = buildEvaluationManifest(fixture);
fixture.contentVersions.find(v => v.entityType === "pack" && v.entityId === fixture.packId).checksum = manifest.contentRef.checksum;
const projection = projectLearnerPack(fixture);
const server = await createServer({ server: { middlewareMode: true }, appType: "custom" });
let checked = 0;
try {
 const { openAttemptContext } = await server.ssrLoadModule("/src/domain/puzzle-attempt.ts");
 const modules = await Promise.all([
  server.ssrLoadModule("/src/components/SituationPuzzle.tsx"),
  server.ssrLoadModule("/src/components/WordFormMeaning.tsx"),
  server.ssrLoadModule("/src/components/SentenceOrderingPuzzle.tsx")
 ]);
 const components = [modules[0].SituationPuzzle, modules[1].WordFormMeaning, modules[2].SentenceOrderingPuzzle];
 for (const [i,puzzle] of authored.entries()) for (const step of puzzle.steps) {
  const context = openAttemptContext(manifest, projection, puzzle.id, step.id);
  if (!context) throw Error("Cannot bind renderer fixture " + step.id);
  const html = renderToStaticMarkup(createElement(components[i], {
   context, projection, createSubmission: () => ({id:"test-attempt",submittedAtUtc:"2027-02-01T00:00:00Z"}),
   onCheckpoint: () => {}, onRecordAttempt: () => {}, onContinue: () => {}, onExit: () => {}
  }));
  const document = new JSDOM(html).window.document;
  const question = [...document.querySelectorAll("h2[lang]")].find(h => h.textContent === step.prompt);
  const scene = [...document.querySelectorAll("div[lang]")].find(d => d.textContent.includes(puzzle.prompt));
  if (question?.getAttribute("lang") !== "ms-MY" || scene?.getAttribute("lang") !== "ms-MY")
   throw Error("Incorrect rendered language for " + step.id);
  checked++;
 }
 const copy = read("artifacts/CNT-03/copy.json");
 for (const [index, expected] of [[5,"Mengunyah dan menelan makanan"],[6,"Menelan cecair"]]) {
  const step = authored[1].steps[index-5];
  const route = step.answerVariants.find(v => v.decision === "accept");
  const meaning = step.interaction.meanings.find(m => m.id === route.response.meaningId);
  if (meaning.text !== expected || copy[index].model.includes("mengambil"))
   throw Error("Consumption meaning regression: " + step.id);
 }
 const result = {result:"pass",renderedSteps:checked,renderedLanguage:"ms-MY",
  consumptionMeaningSteps:["edition-02-step-1","edition-02-step-2"],
  draftSha256:createHash("sha256").update(readFileSync("content/drafts/cnt-03-puzzles-transfer.json")).digest("hex"),
  scope:"Server-rendered real components with a synthetic binding; not a screen-reader or qualified language review."};
 if(process.env.CNT03_WRITE_RENDER_REPORT === "1")
  writeFileSync("artifacts/CNT-03/render-verification.json",JSON.stringify(result,null,2)+"\n");
 console.log("Rendered and verified",checked,"Malay question/scene language tags; consumption routes checked");
} finally { await server.close(); }
