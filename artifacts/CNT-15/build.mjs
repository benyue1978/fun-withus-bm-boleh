import console from "node:console";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
import { countWords } from "./word-count.mjs";

const read = path => JSON.parse(readFileSync(path, "utf8"));
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
const sha = text => createHash("sha256").update(text).digest("hex");
const copy = read("artifacts/CNT-15/copy.json");
const graph = read("content/drafts/cnt-14-arc4.json");
const allocation = read("artifacts/CNT-14/allocation.json").current;
if (copy.length !== 4 || allocation.length !== 20) throw Error("Batch size");
const sparks = [], highlightRefs = [], editorialReviews = [], evidenceLinks = [], counts = [];
for (const [day, row] of copy.entries()) {
  const editionId = "edition-" + (25 + day), id = "spark-" + (25 + day);
  const body = row.body.normalize("NFC"), bodyChecksum = sha(body);
  const words = countWords(body);
  if (words < 180 || words > 250) throw Error("Word count " + id);
  const refs = [], evidenceIds = [];
  for (const item of allocation.slice(day * 5, day * 5 + 5)) {
    const target = graph.targets.find(t => t.id === item.targetId);
    const evidence = graph.evidenceLinks.find(e => e.id === target?.evidenceLinkIds[0]);
    const source = graph.sources.find(s => s.id === evidence?.sourceId);
    const rights = graph.rightsRecords.find(r => r.subjectId === source?.id);
    if (!target || !evidence || !source || rights?.status !== "eligible" || item.editionId !== editionId)
      throw Error("Target or source " + item.targetId);
    const form = target.forms[0], escaped = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp("(?<![\\p{L}\\p{M}])" + escaped + "(?![\\p{L}\\p{M}])", "iu").exec(body);
    if (!match) throw Error("Missing highlight " + form);
    const startOffset = [...body.slice(0, match.index)].length;
    const endOffset = startOffset + [...match[0]].length;
    const hid = id + "-highlight-" + target.id.replace(/^lex-bm-/, "");
    const eid = "cnt15-evidence-" + id + "-" + form;
    highlightRefs.push({ id: hid, sparkId: id, targetId: target.id, locale: "ms-MY",
      startOffset, endOffset, bodyChecksum });
    evidenceLinks.push({ id: eid, subjectType: "spark", subjectId: id, sourceId: source.id,
      locator: evidence.locator, claim: "Lexical reference for " + form + " only. Original narrative and usage remain unreviewed." });
    refs.push(hid); evidenceIds.push(eid);
  }
  const editorialId = id + "-editorial";
  editorialReviews.push({ id: editorialId, subjectType: "spark", subjectId: id, locale: "ms-MY",
    reviewerQualification: "not-assessed", decision: "not-reviewed", date: null,
    notes: "Original provisional agent draft. Context and register remain unverified." });
  sparks.push({ id, editionId, title: row.title, body, highlightRefIds: refs,
    evidenceLinkIds: evidenceIds, editorialReviewIds: [editorialId] });
  counts.push({ id, words, bodyChecksum });
}
const output = { sparks, highlightRefs, editorialReviews };
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read("content/schema/content.schema.v1.2.0.json"), "pack");
for (const [collection, def] of Object.entries({ sparks: "spark", highlightRefs: "highlightRef",
  editorialReviews: "editorialReview", evidenceLinks: "evidenceLink" })) {
  const validate = ajv.compile({ $ref: "pack#/$defs/" + def });
  for (const item of output[collection] ?? evidenceLinks)
    if (!validate(item)) throw Error(collection + JSON.stringify(validate.errors));
}
write("content/drafts/cnt-15-sparks.json", output);
write("artifacts/CNT-15/provenance-overlay.json", { evidenceLinks });
write("artifacts/CNT-15/authorship.json", {
  actorId: "/root/design_merge", roleId: "content-author", runId: "not-exposed-by-runtime",
  origin: "Original provisional agent-authored narratives and titles. Lexical evidence is pinned to CNT-14.",
  rightsStatus: "pending", permittedUses: ["internal draft evaluation"], editorialDecision: "not-reviewed",
  items: sparks.map(s => ({ id: s.id, rightsStatus: "pending" })),
  limits: "No qualified Malay approval, legal clearance or public release is asserted."
});
write("artifacts/CNT-15/graph-report.json", { result: "pass", schemaVersion: "1.2.0",
  sparks: 4, highlights: 20, evidenceLinks: 20, wordCountPolicy: "unicode-word-token-v1", counts,
  limits: "Lexical references support target senses only. Narrative usage and rights remain unreviewed." });
console.log("Validated 4 Sparks and 20 linked highlights");
