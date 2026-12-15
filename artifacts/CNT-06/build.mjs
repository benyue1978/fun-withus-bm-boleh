import { readFileSync, writeFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const write = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + "\n");
const copy = read("artifacts/CNT-06/copy.json"), pins = read("artifacts/CNT-06/source-pins.json");
const fixture = read("artifacts/DES-02/day-08-fixture.v1.0.0.json");
const priorGraphs = ["content/drafts/cnt-01-target-graph.json", "content/drafts/cnt-04-target-graph.json"].map(read);
if (copy.length !== 35 || pins.entries.length !== 35) throw Error("Expected 35 targets");
const targets = [], linguisticRecords = [], evidenceLinks = [], sources = [], rightsRecords = [], current = [];
for (const [i, row] of copy.entries()) {
  const pin = pins.entries[i];
  if (pin.lemma !== row.form) throw Error("Source lemma mismatch " + row.form);
  const slug = row.form.replaceAll(" ", "-"), id = "lex-bm-" + slug + "-001";
  const day = String(Math.floor(i / 5) + 8).padStart(2, "0"), position = String(i % 5 + 1).padStart(2, "0");
  const edition = "edition-" + day, puzzle = edition + "-puzzle-01", step = puzzle + "-step-" + position;
  const data = pin.type === "wikidata";
  const source = data ? "cnt06-source-" + pin.lexeme.toLowerCase() : "cnt06-source-wiktionary-" + slug + "-" + pin.revision;
  const right = source + "-rights", ev = "cnt06-evidence-" + slug;
  const locator = data ? pin.sense + ", revision " + pin.revision : pin.sense + ", oldid " + pin.revision;
  sources.push({ id: source, title: data ? "Wikidata Lexeme " + pin.lexeme : "English Wiktionary: " + row.form + " (Malay section)",
    creatorAttribution: data ? "Wikidata contributors" : "English Wiktionary contributors",
    publisher: "Wikimedia Foundation", canonicalUrl: pin.url, accessDate: pins.accessDate,
    attributionText: (data ? "Wikidata contributors, " : "English Wiktionary contributors, ") + locator + (data ? "" : "; lexical gloss paraphrased; examples are original"),
    usageMode: data ? "CC0 structured Lexeme sense only" : "CC BY-SA 4.0 attributed lexical reference; adaptations must use the same or compatible license",
    rightsRecordIds: [right] });
  rightsRecords.push({ id: right, subjectType: "sourceRecord", subjectId: source,
    licenseOrConsent: data ? "Wikidata structured Lexeme data, CC0 1.0" : "CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/",
    attribution: data ? "Wikidata contributors; " + pins.wikidataLicenseUrl
      : "English Wiktionary contributors; " + pin.url + "; " + pins.wiktionaryLicenseUrl,
    permittedUses: data ? ["structured lexical facts"] : ["attributed lexical reference; adaptations under CC BY-SA 4.0"],
    status: "eligible" });
  evidenceLinks.push({ id: ev, subjectType: "target", subjectId: id, sourceId: source, locator,
    claim: "Lexical sense reference for " + row.form + ": " + row.gloss + ". Context and register remain unverified." });
  targets.push({ id, kind: i === 0 ? "expression" : "word", forms: [row.form],
    glosses: [{ locale: "en", text: row.gloss }], register: ["unreviewed"], region: ["unspecified"],
    introducedByStepId: step, evidenceLinkIds: [ev] });
  const linguisticIds = [], evidenceIds = [ev];
  if (![2, 3].includes(row.examples.length)) throw Error("Example count");
  for (const [j, [text, context]] of row.examples.entries()) {
    const lid = id + "-ling-" + (j + 1), eid = ev + "-ling-" + (j + 1);
    linguisticRecords.push({ id: lid, targetId: id, kind: "example", locale: "ms-MY", text, context, evidenceLinkIds: [eid] });
    evidenceLinks.push({ id: eid, subjectType: "linguisticRecord", subjectId: lid, sourceId: source, locator,
      claim: "Lexical sense reference only. This original example and its context have not been independently verified." });
    linguisticIds.push(lid); evidenceIds.push(eid);
  }
  current.push({ editionId: edition, puzzleId: puzzle, targetId: id, firstStepId: step,
    linguisticRecordIds: linguisticIds, evidenceLinkIds: evidenceIds });
}
const graph = { targets, linguisticRecords, evidenceLinks, sources, rightsRecords };
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read("content/schema/content.schema.v1.2.0.json"), "pack");
for (const [collection, definition] of Object.entries({ targets: "target", linguisticRecords: "linguisticRecord",
  evidenceLinks: "evidenceLink", sources: "source", rightsRecords: "rightsRecord" })) {
  const validate = ajv.compile({ $ref: "pack#/$defs/" + definition });
  for (const item of graph[collection]) if (!validate(item)) throw Error(collection + JSON.stringify(validate.errors));
}
const all = Object.values(graph).flat(), ids = new Set(all.map(x => x.id));
if (ids.size !== all.length) throw Error("Duplicate ID");
const priorIds = new Set(priorGraphs.flatMap(g => Object.values(g).flat().map(x => x.id)));
if ([...ids].some(id => priorIds.has(id))) throw Error("Prior ID collision");
const forms = [...priorGraphs.flatMap(g => g.targets), ...targets].flatMap(t => t.forms.map(f => f.normalize("NFC").toLocaleLowerCase("ms-MY")));
if (new Set(forms).size !== 70) throw Error("Duplicate form");
for (const e of evidenceLinks) if (!ids.has(e.subjectId) || !ids.has(e.sourceId)) throw Error("Bad evidence " + e.id);
for (const r of rightsRecords) if (!ids.has(r.subjectId)) throw Error("Bad rights " + r.id);
for (const a of current) if (!ids.has(a.targetId) || ![2, 3].includes(a.linguisticRecordIds.length)
  || ![...a.linguisticRecordIds, ...a.evidenceLinkIds].every(id => ids.has(id))) throw Error("Bad allocation");
const counts = Object.fromEntries([...new Set(current.map(a => a.editionId))].map(id => [id, current.filter(a => a.editionId === id).length]));
if (Object.keys(counts).length !== 7 || Object.values(counts).some(n => n !== 5)) throw Error("Edition count mismatch");
const first = current[0];
if (fixture.edition.id !== first.editionId || fixture.target.id !== first.targetId || fixture.puzzle.id !== first.puzzleId
  || fixture.puzzle.step.id !== first.firstStepId || fixture.reviewPrompt.targetId !== first.targetId
  || fixture.spark.highlights[0].targetId !== first.targetId || fixture.saveAction.targetId !== first.targetId) throw Error("Day 08 fixture mismatch");
const reconciliation = { fixturePath: "artifacts/DES-02/day-08-fixture.v1.0.0.json", editionId: first.editionId,
  puzzleId: first.puzzleId, stepId: first.firstStepId, targetId: first.targetId, sparkId: fixture.spark.id,
  highlightId: fixture.spark.highlights[0].id, reviewPromptId: fixture.reviewPrompt.id, saveActionId: fixture.saveAction.id,
  note: "Identity only. The design fixture's PRPM rights and conversational claims remain unresolved." };
write("content/drafts/cnt-06-target-graph.json", graph);
write("artifacts/CNT-06/allocation.json", { priorGraphs: ["content/drafts/cnt-01-target-graph.json",
  "content/drafts/cnt-04-target-graph.json"], arc1TargetsChecked: 35, counts, current, day08: reconciliation });
write("artifacts/CNT-06/graph-report.json", { result: "pass", schemaVersion: "1.2.0", newTargets: targets.length,
  originalExamples: linguisticRecords.length, evidenceLinks: evidenceLinks.length, sourceRecords: sources.length,
  rightsRecords: rightsRecords.length, arc1DistinctFormsChecked: 35, cumulativeDistinctForms: 70,
  editionCounts: counts, day08: reconciliation, limits: "Fragment schema and graph checks only. Language and release gates remain open." });
console.log("Validated", targets.length, "new targets,", linguisticRecords.length, "examples and Day 08 fixture identities");
