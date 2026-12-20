import { Buffer } from 'node:buffer';
import process from 'node:process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { applyReadingGlosses } from './reading-glosses.mjs';
import { packContentChecksum } from './canonical-content.mjs';

const base = 'artifacts/RELEASE-SUCCESSOR-01/candidate/';
const out = 'artifacts/RELEASE-REVIEWED-01/candidate/';
const evidence = 'artifacts/RELEASE-SUCCESSOR-REVIEW-01/decisions.json';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => JSON.stringify(value) + '\n';
const read = path => JSON.parse(readFileSync(path));
const verify = (path, hash) => {
  if (digest(readFileSync(path)) !== hash) throw Error('Stale input ' + path);
};

export function build() {
  verify(base + 'manifest.json', '9dafec86a5669003f0793e2c3033532f13a760a3fdfdcbc24f9f24263c7cae89');
  const evidenceHash = 'dac7a2c999dcf4c5cfaaceefb6bd588eaf3bf4f19d9d48eb9d14c82539b9c885';
  verify(evidence, evidenceHash);
  const manifest = read(base + 'manifest.json');
  const review = read(evidence);
  for (const input of [...manifest.inputs, ...manifest.files.map(f => ({path: base + f.name, sha256: f.sha256})), manifest.support, ...review.inputs]) verify(input.path, input.sha256);
  const data = Object.fromEntries(manifest.files.map(f => [f.name, read(base + f.name)]));
  const pack = data['pack.json'];
  const checksum = packContentChecksum(pack);
  if (pack.packVersion !== '1.3.6' || checksum !== manifest.contentChecksum) throw Error('Invalid core');
  const spans = new Map(data['gloss-plan.json'].stories.flatMap(s => s.spans.map(x => [x.id, {span:x, bodyChecksum:s.bodyChecksum}])));
  const decisions = data['gloss-decisions.json'];
  const expected = manifest.pendingIndependentReview.glossIds;
  const seen = [];
  if (review.decisions.length !== 4) throw Error('Invalid review count');
  for (const r of review.decisions) {
    if (r.decision !== 'accept' || r.reviewerRole !== review.reviewerRole || !r.rationale) throw Error('Invalid review');
    if (r.id === 'l50/start/choices/0') {
      const lesson = data['dialogue-practice.json'].lessons.find(l => l.editionId === 'l50');
      const choice = lesson?.nodes?.find(n => n.id === 'start')?.choices?.[0];
      if (!choice || digest(JSON.stringify(choice)) !== r.choiceSha256) throw Error('Stale choice');
      continue;
    }
    const s = spans.get(r.id);
    const d = decisions.find(d => d.id === r.id);
    if (!expected.includes(r.id) || seen.includes(r.id) || !s || !d || d.decision !== 'uncertain' ||
      s.bodyChecksum !== r.bodyChecksum || d.bodyChecksum !== r.bodyChecksum ||
      digest(JSON.stringify(s.span)) !== r.spanSha256 || d.spanSha256 !== r.spanSha256) throw Error('Stale span');
    seen.push(r.id);
    Object.assign(d, {decision:r.decision, rationale:r.rationale, reviewerRole:r.reviewerRole, evidenceSha256:evidenceHash});
  }
  if (seen.length !== 3 || !review.decisions.some(r => r.id === 'l50/start/choices/0')) throw Error('Incomplete review');
  data['reviewed-projection.json'] = applyReadingGlosses(pack, data['projection.json'], checksum, data['gloss-plan.json'], decisions);
  const files = Object.entries(data).map(([name, value]) => ({name, sha256:digest(name === 'gloss-decisions.json' || name === 'reviewed-projection.json' ? json(value) : readFileSync(base + name))}));
  const record = {formatVersion:1, issue:437, status:'internal-candidate-only', packId:pack.packId, packVersion:pack.packVersion,
    contentChecksum:checksum, files, support:manifest.support, review:{path:evidence, sha256:evidenceHash, reviewerRole:review.reviewerRole},
    notice:'Agent editorial decisions are scoped to the recorded subjects. Public rights and release authorization remain absent. Learner testing is optional.'};
  return {data, record};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {data, record} = build();
  mkdirSync(out, {recursive:true});
  const files = Object.fromEntries(Object.entries(data).map(([name, value]) => [out + name,
    ['gloss-decisions.json','reviewed-projection.json'].includes(name) ? json(value) : readFileSync(base + name)]));
  files[out + 'manifest.json'] = JSON.stringify(record, null, 2) + '\n';
  for (const [path, bytes] of Object.entries(files)) {
    if (process.argv.includes('--check')) {
      if (!readFileSync(path).equals(Buffer.from(bytes))) throw Error('Stale output ' + path);
    } else writeFileSync(path, bytes, {flag:'wx'});
  }
}
