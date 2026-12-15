import { readFileSync, writeFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const write = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + "\n");
const copy = read("artifacts/CNT-04/copy.json");
const pins = read("artifacts/CNT-04/source-pins.json");
const priorGraph = read("content/drafts/cnt-01-target-graph.json");
const prior = read("artifacts/CNT-01/allocation.json");
if (copy.length !== 20 || pins.wikidata.length !== 20 || prior.length !== 15) throw Error("Unexpected batch size");
const targets = [], linguisticRecords = [], evidenceLinks = [], sources = [], rightsRecords = [], current = [];
for (const [i, row] of copy.entries()) {
  const pin = pins.wikidata[i];
  if (pin.lemma !== row.form || pin.language !== "Q9237") throw Error("Source lemma mismatch " + row.form);
  const slug = row.form.replaceAll(" ", "-"), id = "lex-bm-" + slug + "-001";
  const edition = "edition-0" + (Math.floor(i / 5) + 4), step = edition + "-step-" + (i % 5 + 1);
  const source = "cnt04-source-" + pin.lexeme.toLowerCase(), right = "cnt04-rights-" + pin.lexeme.toLowerCase();
  const ev = "cnt04-evidence-" + slug, locator = pin.sense + ", revision " + pin.revision;
  sources.push({ id: source, title: "Wikidata Lexeme " + pin.lexeme, creatorAttribution: "Wikidata contributors",
    publisher: "Wikimedia Foundation", canonicalUrl: pin.url, accessDate: pins.accessDate,
    attributionText: "Wikidata contributors, " + locator, usageMode: "CC0 structured Lexeme sense only",
    rightsRecordIds: [right] });
  rightsRecords.push({ id: right, subjectType: "sourceRecord", subjectId: source,
    licenseOrConsent: "Wikidata structured Lexeme data, CC0 1.0", attribution: "Wikidata contributors; " + pins.licenseUrl,
    permittedUses: ["structured lexical facts"], status: "eligible" });
  evidenceLinks.push({ id: ev, subjectType: "target", subjectId: id, sourceId: source, locator,
    claim: "Lexical sense reference for " + row.form + ": " + row.gloss + ". Context and register remain unverified." });
  targets.push({ id, kind: row.form.includes(" ") ? "expression" : "word", forms: [row.form],
    glosses: [{ locale: "en", text: row.gloss }], register: ["unreviewed"], region: ["unspecified"],
    introducedByStepId: step, evidenceLinkIds: [ev] });
  const linguisticIds = [], evidenceIds = [ev];
  if (row.examples.length < 2 || row.examples.length > 3) throw Error("Example count");
  for (const [j, [text, context]] of row.examples.entries()) {
    const lid = id + "-ling-" + (j + 1), eid = ev + "-ling-" + (j + 1);
    linguisticRecords.push({ id: lid, targetId: id, kind: "example", locale: "ms-MY", text, context, evidenceLinkIds: [eid] });
    evidenceLinks.push({ id: eid, subjectType: "linguisticRecord", subjectId: lid, sourceId: source, locator,
      claim: "Lexical sense reference only. This original example and its context have not been independently verified." });
    linguisticIds.push(lid); evidenceIds.push(eid);
  }
  current.push({ editionId: edition, targetId: id, firstStepId: step, linguisticRecordIds: linguisticIds, evidenceLinkIds: evidenceIds });
}
const graph = { targets, linguisticRecords, evidenceLinks, sources, rightsRecords };
const schema = read("content/schema/content.schema.v1.2.0.json");
const ajv = new Ajv2020({ strict: false, validateFormats: false }); ajv.addSchema(schema, "pack");
for (const [collection, definition] of Object.entries({ targets: "target", linguisticRecords: "linguisticRecord",
  evidenceLinks: "evidenceLink", sources: "source", rightsRecords: "rightsRecord" })) {
  const validate = ajv.compile({ $ref: "pack#/$defs/" + definition });
  for (const item of graph[collection]) if (!validate(item)) throw Error(collection + JSON.stringify(validate.errors));
}
const all = Object.values(graph).flat(), ids = new Set(all.map(x => x.id));
if (ids.size !== all.length) throw Error("Duplicate ID");
const priorIds = new Set(Object.values(priorGraph).flat().map(x => x.id));
if ([...ids].some(id => priorIds.has(id))) throw Error("Prior ID collision");
const forms = [...priorGraph.targets, ...targets].flatMap(t => t.forms.map(f => f.normalize("NFC").toLocaleLowerCase("ms-MY")));
if (new Set(forms).size !== 35) throw Error("Duplicate form");
for (const e of evidenceLinks) if (!ids.has(e.subjectId) || !ids.has(e.sourceId)) throw Error("Bad evidence " + e.id);
for (const r of rightsRecords) if (!ids.has(r.subjectId)) throw Error("Bad rights " + r.id);
for (const a of current) {
  if (!ids.has(a.targetId) || ![2, 3].includes(a.linguisticRecordIds.length) ||
      ![...a.linguisticRecordIds, ...a.evidenceLinkIds].every(id => ids.has(id))) throw Error("Bad allocation");
}
const allocations = [...prior, ...current];
if (new Set(allocations.map(a => a.targetId)).size !== 35 || new Set(allocations.map(a => a.firstStepId)).size !== 35) throw Error("Cumulative collision");
const counts = Object.fromEntries([...new Set(allocations.map(a => a.editionId))].map(id => [id, allocations.filter(a => a.editionId === id).length]));
if (Object.keys(counts).length !== 7 || Object.values(counts).some(n => n !== 5)) throw Error("Edition count mismatch");
write("content/drafts/cnt-04-target-graph.json", graph);
write("artifacts/CNT-04/allocation.json", { priorAllocation: "artifacts/CNT-01/allocation.json", counts, cumulativeTargets: 35, current, all: allocations });
console.log("Validated", targets.length, "new targets,", linguisticRecords.length, "original records,", allocations.length, "cumulative targets");
