import assert from 'node:assert/strict';
import fs from 'node:fs';
import process from 'node:process';
import console from 'node:console';
import { execFileSync } from 'node:child_process';
import Ajv2020 from 'ajv/dist/2020.js';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';

const dir = 'artifacts/CNT-23';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const schema = read(dir + '/sidecar.schema.json');
const checkSchema = new Ajv2020({allErrors:true, strict:false}).compile(schema);
const sidecar = read(dir + '/sidecar.json');
const sourceCheck = read(dir + '/source-verification.json');

function validate(report, verification) {
  assert(checkSchema(report), JSON.stringify(checkSchema.errors));
  assert.equal(verification.result, 'pass');
  const sources = new Map(report.sources.map(s => [s.sourceId, s]));
  assert.equal(sources.size, 20);
  const checked = new Map(verification.sources.map(s => [s.sourceId, s]));
  assert.equal(checked.size, sources.size);
  for (const s of sources.values()) {
    assert.equal(s.rights.status, 'eligible');
    assert(s.rights.licenseOrConsent.includes('CC0'));
    assert(s.rights.permittedUses.includes('structured lexical facts'));
    assert.equal(s.licenseUrl, 'https://www.wikidata.org/wiki/Wikidata:Licensing');
    const graph = read('content/drafts/cnt-14-arc4.json');
    assert.deepEqual(s.source, graph.sources.find(x => x.id === s.sourceId));
    assert.deepEqual(s.rights, graph.rightsRecords.find(x => x.id === s.rights.id));
    const v = checked.get(s.sourceId);
    assert(v && v.sense === s.pin.sense && v.sha256 === s.pin.entityJsonSha256 && v.revision === s.pin.revision);
    assert.equal(v.lemma, s.pin.lemma);
  }
  const ids = new Set(), counts = {};
  const findings = new Map(report.findings.map(f => [f.id, f]));
  assert.equal(findings.size, report.findings.length);
  const pinPaths = new Map(report.inputPins.map(p => [p.path, p]));
  let historical = 0;
  for (const r of report.records) {
    const key = r.subjectType + ':' + r.subjectId;
    assert(!ids.has(key), 'Duplicate ' + key);
    ids.add(key);
    counts[r.subjectType] = (counts[r.subjectType] ?? 0) + 1;
    assert.equal(r.reviewer.actorId, report.reviewer.actorId);
    assert.notEqual(r.authorId, r.reviewer.actorId, 'Self-review');
    assert.equal(pinPaths.get(r.path)?.revision, r.revision, 'Unpinned revision');
    assert(r.sourceIds.every(id => sources.has(id)), 'Unknown source');
    const currentEditorial = read(r.path).editorialReviews ?? [];
    assert.deepEqual(r.editorial.map(e => e.record), currentEditorial.filter(e => e.subjectId === r.subjectId));
    for (const e of r.editorial) assert.equal(e.sha256, canonicalChecksum(e.record));
    assert(r.findingIds.every(id => findings.get(id)?.subjectId === r.subjectId), 'Invalid finding');
    if (r.decision !== 'approve') assert(r.findingIds.length, 'Unexplained block');
    if (r.history) {
      historical++;
      assert.equal(pinPaths.get(r.history.path)?.revision, r.history.revision);
      assert.notEqual(r.history.sha256, r.sha256, 'Superseded record unchanged');
      for (const e of r.history.editorial) assert.equal(e.sha256, canonicalChecksum(e.record));
    }
    if (r.subjectType === 'answerVariant') assert(['accept','reject'].includes(r.observed.decision) && r.observed.feedback);
  }
  assert.deepEqual(counts, {target:20, linguistic:40, step:20, answerVariant:48, transfer:20, highlight:20, spark:4});
  assert.equal(historical, 43, 'Missing supersession history');
  for (const f of findings.values()) {
    const r = report.records.find(r => r.subjectId === f.subjectId && ['transfer','step'].includes(r.subjectType));
    assert(r && r.findingIds.includes(f.id));
    if (!f.recheck) assert.equal(r.decision, 'revise', 'Open finding approved');
    else {
      assert.equal(f.disposition, 'fixed-verified');
      assert.equal(r.decision, 'approve');
      assert.notEqual(f.recheck.actorId, r.authorId, 'Author closed finding');
      assert.equal(f.recheck.contentSha256, r.sha256);
      assert.equal(f.fixReference.path, r.path);
      assert.equal(r.history.decision, 'revise');
    }
  }
  return true;
}
validate(sidecar, sourceCheck);
execFileSync(process.execPath, [dir + '/build.mjs', '--check'], {stdio:'inherit'});
if (process.argv.includes('--self-test')) {
  const mutations = [
    x => { x.records[0].reviewer.actorId = x.records[0].authorId; },
    x => { x.records[0].sourceIds = ['missing']; },
    x => { x.sources[0].rights.status = 'unknown'; },
    x => { x.records.pop(); },
    x => { x.records.find(r => r.history).history = null; },
    x => { x.records.find(r => r.editorial.length).editorial[0].sha256 = '0'.repeat(64); },
    x => { x.findings[0].recheck = null; },
    x => { x.records.find(r => r.findingIds.length).findingIds = []; },
    x => { x.findings[1].recheck.actorId = x.records.find(r => r.subjectId === x.findings[1].subjectId).authorId; }
  ];
  for (const mutate of mutations) {
    const copy = globalThis.structuredClone(sidecar);
    mutate(copy);
    assert.throws(() => validate(copy, sourceCheck), undefined, 'Negative fixture accepted');
  }
  console.log('Passed', mutations.length, 'negative fixtures');
}
console.log('Validated', sidecar.records.length, 'subject records and', sidecar.sources.length, 'sources');
