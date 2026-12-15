import console from "node:console";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
import { countWords } from "./word-count.mjs";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
const sha = v => createHash("sha256").update(v).digest("hex");
const copy = read("artifacts/CNT-17/copy.json");
const refs = read("artifacts/CNT-16/source-references.json");
const capstones = read("content/drafts/cnt-16-capstones.json").puzzleInstances;
if (copy.length !== 2 || refs.length !== 10) throw Error("Unexpected batch size");
const sparks = [], highlightRefs = [], evidenceLinks = [], editorialReviews = [], sourceReferences = [], counts = [];
for (const [day, row] of copy.entries()) {
  const editionId = "edition-" + (29 + day), id = "spark-" + (29 + day);
  const body = row.body.normalize("NFC"), bodyChecksum = sha(body), words = countWords(body);
  if (words < 180 || words > 250) throw Error("Word count " + id + " " + words);
  const highlightIds = [], evidenceIds = [];
  const targetIds = capstones[day].targetIds;
  for (const targetId of targetIds) {
    const ref = refs.find(r => r.targetId === targetId);
    if (!ref || ref.rightsStatus !== "eligible") throw Error("Missing source " + targetId);
    const graph = read(ref.graphPath), target = graph.targets.find(t => t.id === targetId);
    const source = graph.sources.find(s => s.id === ref.sourceId);
    const rights = graph.rightsRecords.find(r => r.id === ref.rightsId);
    const evidence = graph.evidenceLinks.find(e => target?.evidenceLinkIds.includes(e.id));
    if (!target || !source || !rights || !evidence || rights.subjectId !== source.id
      || rights.status !== "eligible" || !rights.permittedUses.includes("structured lexical facts")
      || source.canonicalUrl !== ref.pin.url || evidence.sourceId !== source.id) throw Error("Bad provenance " + targetId);
    const form = target.forms[0], escaped = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp("(?<![\\p{L}\\p{M}])" + escaped + "(?![\\p{L}\\p{M}])", "iu").exec(body);
    if (!match) throw Error("Missing highlight " + form);
    const startOffset = [...body.slice(0, match.index)].length, endOffset = startOffset + [...match[0]].length;
    const hid = id + "-highlight-" + targetId.replace(/^lex-bm-/, "");
    const eid = "cnt17-evidence-" + id + "-" + targetId.replace(/^lex-bm-/, "");
    highlightRefs.push({ id: hid, sparkId: id, targetId, locale: "ms-MY", startOffset, endOffset, bodyChecksum });
    evidenceLinks.push({ id: eid, subjectType: "spark", subjectId: id, sourceId: source.id,
      locator: evidence.locator, claim: "Lexical reference for " + form + " only. Original narrative and contextual use remain unreviewed." });
    sourceReferences.push({ sparkId: id, highlightId: hid, evidenceId: eid, ...ref });
    highlightIds.push(hid); evidenceIds.push(eid);
  }
  const editorialId = id + "-editorial";
  editorialReviews.push({ id: editorialId, subjectType: "spark", subjectId: id, locale: "ms-MY",
    reviewerQualification: "not-assessed", decision: "not-reviewed", date: null,
    notes: "Original provisional synthesis narrative. Context and register remain unverified." });
  sparks.push({ id, editionId, title: row.title, body, highlightRefIds: highlightIds,
    evidenceLinkIds: evidenceIds, editorialReviewIds: [editorialId] });
  counts.push({ id, words, bodyChecksum });
}
const graph = { sparks, highlightRefs, evidenceLinks, editorialReviews };
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read("content/schema/content.schema.v1.2.0.json"), "pack");
for (const [key, def] of Object.entries({ sparks: "spark", highlightRefs: "highlightRef",
  evidenceLinks: "evidenceLink", editorialReviews: "editorialReview" })) {
  const validate = ajv.compile({ $ref: "pack#/$defs/" + def });
  for (const item of graph[key]) if (!validate(item)) throw Error(key + JSON.stringify(validate.errors));
}
write("content/drafts/cnt-17-sparks.json", graph);
write("artifacts/CNT-17/source-references.json", sourceReferences);
write("artifacts/CNT-17/authorship.json", {
  actorId: "/root/design_merge", roleId: "content-author", runId: "not-exposed-by-runtime",
  origin: "Original provisional agent-authored narratives and titles. Lexical evidence is inherited from accepted target graphs.",
  rightsStatus: "pending", permittedUses: ["internal draft evaluation"], editorialDecision: "not-reviewed",
  items: sparks.map(s => ({ id: s.id, rightsStatus: "pending" })),
  limits: "No qualified Malay approval, legal clearance or public release is asserted."
});
write("artifacts/CNT-17/graph-report.json", { result: "pass", schemaVersion: "1.2.0", sparks: 2,
  highlights: 10, evidenceLinks: 10, wordCountPolicy: "unicode-word-token-v1", counts,
  limits: "Lexical references support target senses only. Narrative usage and rights remain unreviewed." });
console.log("Validated 2 Sparks and 10 linked highlights");
