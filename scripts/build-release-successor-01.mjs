import process from 'node:process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { packContentChecksum } from './canonical-content.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';
import { auditContentPack } from '../tools/content-audit/public-v1.3.mjs';

const base = 'artifacts/AGENT-EDIT-01/candidate/';
const out = 'artifacts/RELEASE-SUCCESSOR-01/candidate/';
const supportSource = 'content/learner-copy/lesson-support.agent-edit-01.v1.json';
const supportPath = 'content/learner-copy/lesson-support.release-successor-01.v1.json';
const hash = b => createHash('sha256').update(b).digest('hex');
const read = p => JSON.parse(readFileSync(p));
const json = x => JSON.stringify(x) + '\n';
export function build() {
  const pins = {
    [base + 'manifest.json']: 'f1d0e0b06f865614c587fe151c18f6936dba9604b1dc796d9569d5d5bf732334',
    'artifacts/RELEASE-GLOSS-FIX-01/reviewed-projection.json': '099f9cb38fafed9725320605bceda35f5a8a31584227912b7a67640333b4de2b',
    'artifacts/RELEASE-DIALOGUE-FIX-01/dialogue-practice.json': 'bd4c839341ae58ec6e30a8c99202ac6478c481a3ddf43c619e8493fb1b3ba66d',
    [supportSource]: '3a1dc27d42c6d8a0d89c4eec90d1b5735e7ce25cfaac076bc60d75de835c41e3'
  };
  for (const [path, pin] of Object.entries(pins)) if (hash(readFileSync(path)) !== pin) throw Error('Stale input ' + path);
  const manifest = read(base + 'manifest.json');
  for (const f of manifest.files) if (hash(readFileSync(base + f.name)) !== f.sha256) throw Error('Stale ' + f.name);
  const pack = read(base + 'pack.json');
  const oldProjection = projectLearnerPack(pack);
  const oldPlan = read(base + 'gloss-plan.json');
  const oldDecisions = read(base + 'gloss-decisions.json');
  const corrected = read('artifacts/RELEASE-GLOSS-FIX-01/reviewed-projection.json');
  for (const id of ['l24-t02', 'l53-t05']) {
    const target = pack.targets.find(t => t.id === id);
    const gloss = corrected.targets.find(t => t.id === id).glosses.find(g => g.locale === 'en').text;
    const expected = id === 'l24-t02' ? 'short' : 'had just';
    if (gloss !== expected) throw Error('Unexpected correction');
    target.glosses.find(g => g.locale === 'en').text = gloss;
  }
  pack.packVersion = '1.3.6';
  const pv = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  pv.id = 'candidate-pack-version-release-successor-01';
  pv.entityVersion = pack.packVersion;
  const checksum = packContentChecksum(pack);
  pv.checksum = checksum;
  const projection = projectLearnerPack(pack);
  const evaluator = buildEvaluationManifest(pack);
  const words = bindWordChallenges(read(base + 'word-challenges.json').map(d => ({
    ...d, pack: { ...d.pack, packVersion: pack.packVersion, checksum }
  })), projection);
  const morphology = { ...read(base + 'morphology-practice.json'), packChecksum: checksum };
  const dialogue = { ...read('artifacts/RELEASE-DIALOGUE-FIX-01/dialogue-practice.json'), packChecksum: checksum };
  const credits = { ...read(base + 'credits.json'), packVersion: pack.packVersion, contentChecksum: checksum };
  const support = read(supportSource);
  if (support.contentChecksum !== manifest.contentChecksum) throw Error('Stale support');
  support.contentChecksum = checksum;
  support.packVersion = pack.packVersion;
  const plan = planReadingGlosses(pack, projection, checksum);
  const spans = new Map(oldPlan.stories.flatMap(s => s.spans.map(x => [x.id, { span: x, story: s }])));
  const decisions = new Map(oldDecisions.map(d => [d.id, d]));
  const pending = [];
  const rebound = plan.stories.flatMap(story => story.spans.map(span => {
    const previous = spans.get(span.id), d = decisions.get(span.id);
    const before = oldProjection.sparks.find(s => s.id === story.sparkId)?.body;
    const after = projection.sparks.find(s => s.id === story.sparkId)?.body;
    if (previous && d && before === after && previous.story.bodyChecksum === story.bodyChecksum &&
        JSON.stringify(previous.span) === JSON.stringify(span) &&
        d.spanSha256 === hash(JSON.stringify(previous.span)) && d.bodyChecksum === story.bodyChecksum) return d;
    pending.push(span.id);
    return { id: span.id, bodyChecksum: story.bodyChecksum, spanSha256: hash(JSON.stringify(span)),
      decision: 'uncertain', rationale: 'Changed subject requires independent review.', reviewerRole: 'pending-independent-review',
      sourceRevision: oldDecisions[0].sourceRevision };
  }));
  const reviewed = applyReadingGlosses(pack, projection, checksum, plan, rebound);
  const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest: evaluator });
  if (audit.structuralStatus !== 'pass') throw Error('Structural audit failed');
  const outputs = { 'pack.json': pack, 'projection.json': projection, 'evaluator.json': evaluator,
    'word-challenges.json': words, 'morphology-practice.json': morphology, 'dialogue-practice.json': dialogue,
    'credits.json': credits, 'gloss-plan.json': plan, 'gloss-decisions.json': rebound,
    'reviewed-projection.json': reviewed, 'audit.json': audit };
  const inputs = [base + 'manifest.json', 'artifacts/RELEASE-GLOSS-FIX-01/reviewed-projection.json',
    'artifacts/RELEASE-DIALOGUE-FIX-01/dialogue-practice.json', supportSource];
  const record = { formatVersion: 1, issue: 437, status: 'internal-review-required', packVersion: pack.packVersion,
    contentChecksum: checksum, inputs: inputs.map(path => ({ path, sha256: hash(readFileSync(path)) })),
    pendingIndependentReview: { glossIds: pending, dialogue: ['l50/start/choices/0'] },
    decisionBinding: 'Unchanged complete span and full story body verified mechanically. Prior decisions retain original reviewer identity.',
    files: Object.entries(outputs).map(([name, value]) => ({ name, sha256: hash(json(value)) })),
    support: { path: supportPath, sha256: hash(JSON.stringify(support, null, 2) + '\n') } };
  return { outputs, support, record };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { outputs, support, record } = build();
  const files = Object.fromEntries(Object.entries(outputs).map(([n,v]) => [out+n,json(v)]));
  files[out+'manifest.json'] = JSON.stringify(record,null,2)+'\n';
  files[supportPath] = JSON.stringify(support,null,2)+'\n';
  if (process.argv.includes('--check')) {
    for (const [p,b] of Object.entries(files)) if (readFileSync(p,'utf8') !== b) throw Error('Stale '+p);
  } else {
    mkdirSync(out,{recursive:true});
    for (const [p,b] of Object.entries(files)) writeFileSync(p,b,{flag:'wx'});
  }
}
