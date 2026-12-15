import console from 'node:console';
import process from 'node:process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';

const dir = 'artifacts/CNT-20';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const schema = read(dir + '/sidecar.schema.json');
const checkSchema = new Ajv2020({allErrors:true, strict:false}).compile(schema);
const report = read(dir + '/sidecar.json');
const sourceReport = read(dir + '/source-verification.json');

function validate(sidecar, verification) {
  assert(checkSchema(sidecar), JSON.stringify(checkSchema.errors));
  const sources = new Map(sidecar.sources.map(s => [s.id, s]));
  assert.equal(sources.size, sidecar.sources.length, 'Duplicate source');
  assert.equal(verification.result, 'pass');
  const verified = new Map(verification.sources.map(s => [s.id, s]));
  assert.equal(verified.size, sources.size);
  for (const s of sources.values()) {
    assert(s.rights.every(r => r.status === 'eligible'), 'Ineligible alternate rights');
    assert.equal(verified.get(s.id)?.permission, s.permission, 'Unverified permission');
    const v = verified.get(s.id);
    if (s.permission === 'structured-lexical-facts') {
      assert.equal(v.sha256, s.pin.entityJsonSha256);
      assert.equal(v.revision, s.pin.revision);
      assert.equal(v.sense, s.pin.sense);
    } else {
      assert.equal(v.revision, s.pin.revision);
      assert.equal(v.sentenceId, s.pin.sentenceId);
      assert.deepEqual(v.files, s.pin.files);
    }
  }
  const ids = new Set();
  const findings = new Map(sidecar.findings.map(f => [f.id, f]));
  assert.equal(findings.size, sidecar.findings.length);
  assert.equal(findings.size, 4);
  const counts = {};
  for (const r of sidecar.records) {
    const key = r.subjectType + ':' + r.subjectId;
    assert(!ids.has(key), 'Duplicate subject ' + key);
    ids.add(key);
    counts[r.subjectType] = (counts[r.subjectType] ?? 0) + 1;
    assert.notEqual(r.authorId, r.actorId, 'Self-review');
    assert.equal(r.actorId, sidecar.reviewer.actorId);
    for (const id of r.sourceIds) assert(sources.has(id), 'Unknown source ' + id);
    for (const id of r.findingIds) assert.equal(findings.get(id)?.subjectId, r.subjectId);
    if (r.decision === 'blocked') assert(r.findingIds.length, 'Unexplained block');
    if (r.subjectType === 'answerVariant') assert(['accept','reject'].includes(r.observed.decision) && r.observed.feedback);
    if (r.subjectType === 'step') assert.equal(r.observed.hints.length, 2);
  }
  assert.deepEqual(counts, {target:35, linguistic:70, step:35, answerVariant:70, transfer:35, highlight:35, spark:7});
  const prpm = sidecar.history.sources.filter(s => s.source.id.startsWith('source-prpm-'));
  assert.equal(prpm.length, 15);
  assert(prpm.every(s => s.rights.every(r => r.status === 'unknown')), 'Historical PRPM status changed');
  for (const f of findings.values()) {
    const r = sidecar.records.find(r => r.subjectId === f.subjectId && r.subjectType === 'transfer');
    assert(r && r.findingIds.includes(f.id));
    assert.equal(r.decision, 'blocked', 'Original finding must remain blocked');
    assert.equal(f.disposition, 'fixed-verified');
    assert.equal(f.recheck.result, 'verified');
    assert.notEqual(f.recheck.actorId, r.effective?.authorId, 'Author closed finding');
    assert.equal(r.effective?.decision, 'provisional-internal');
    assert.equal(r.effective?.contentSha256, f.recheck.effectiveContentSha256);
    assert.equal(r.effective?.sourcePath, f.recheck.overridePath);
    const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
    assert.equal(hash(f.recheck.overridePath), f.recheck.overrideSha256);
    assert.equal(hash(f.recheck.priorReviewPath), f.recheck.priorReviewSha256);
    const priorReview = read(f.recheck.priorReviewPath);
    if (f.recheck.overridePath.includes("cnt-27")) assert.equal(priorReview.reviewer.actorId, f.recheck.actorId);
    assert.notEqual(priorReview.author.actorId, f.recheck.actorId);
    assert.equal(priorReview.author.actorId, r.effective.authorId);
    assert.equal(priorReview.content.sha256, f.recheck.overrideSha256);
    assert.equal(priorReview.verdict, 'pass');
    const models = {
      'edition-06-review-2':'Saya akan menaiki bas ekspres.',
      'edition-02-review-1':'Kami makan di kantin selepas kelas.',
      'edition-02-review-2':'Ali minum selepas berjalan jauh.',
      'edition-02-review-5':'Saya pergi ke kedai untuk membeli sabun.'
    };
    assert.equal(r.effective?.observed.model, models[f.subjectId]);
  }
  return true;
}

validate(report, sourceReport);
// Rebuild from the pinned originals and notes. This also detects changed input bytes.
execFileSync(process.execPath, [dir + '/build.mjs', '--check'], {stdio:'inherit'});
if (process.argv.includes('--self-test')) {
  const mutations = [
    x => { x.records[0].actorId = x.records[0].authorId; },
    x => { x.records[0].sourceIds = ['missing']; },
    x => { x.sources[0].rights[0].status = 'unknown'; },
    x => { x.records.pop(); },
    x => { x.history.sources[0].rights[0].status = 'eligible'; },
    x => { x.records.find(r => r.decision === 'blocked').findingIds = []; },
    x => { x.records.find(r => r.effective).effective.observed.model = 'Saya ada tiket bas.'; },
    x => { x.findings[0].recheck.actorId = x.records.find(r => r.effective).effective.authorId; },
    x => { x.findings[2].recheck.overrideSha256 = '0'.repeat(64); }
  ];
  for (const mutate of mutations) {
    const copy = globalThis.structuredClone(report);
    mutate(copy);
    assert.throws(() => validate(copy, sourceReport), undefined, 'Negative fixture was accepted');
  }
  console.log('Passed', mutations.length, 'negative fixtures');
}
console.log('Validated', report.records.length, 'subject records and', report.sources.length, 'pinned sources');
