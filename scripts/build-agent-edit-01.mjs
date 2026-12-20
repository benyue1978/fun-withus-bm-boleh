import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildLangFix04 } from './build-lang-fix-04.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';
import { auditContentPack } from '../tools/content-audit/public-v1.3.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceDir = 'artifacts/LANG-FIX-04-BUILD/candidate';
const destination = 'artifacts/AGENT-EDIT-01/candidate';
const version = '1.3.5';
const oldSentence = 'Harga pada resit itu tertera dalam ringgit dan lima puluh sen.';
const newSentence = 'Harga pada resit itu tertera sebagai dua belas ringgit dan lima puluh sen.';

export function buildAgentEdit01() {
  const manifestBytes = readFileSync(join(sourceDir, 'manifest.json'));
  const manifest = JSON.parse(manifestBytes);
  for (const file of manifest.files) {
    if (hash(readFileSync(join(sourceDir, file.name))) !== file.sha256) throw new Error('Stale source: ' + file.name);
  }
  const source = buildLangFix04();
  if (canonicalChecksum(source.pack) !== canonicalChecksum(JSON.parse(readFileSync(join(sourceDir, 'pack.json')))))
    throw new Error('Source reconstruction mismatch');
  const pack = globalThis.structuredClone(source.pack);
  const puzzle = pack.puzzleInstances.find(p => p.id === 'l43-puzzle');
  const step = puzzle.steps.find(s => s.id === 'l43-step-7');
  if (step.prompt !== 'Invite someone to attend the cleanup.' || step.interaction.options[1].label !== 'hadir')
    throw new Error('Stale l43 step');
  step.prompt = 'Choose the Malay word for attend.';
  const spark = pack.sparks.find(s => s.id === 'l59-spark');
  if (spark.body.split(oldSentence).length !== 2) throw new Error('Stale l59 story');
  const oldBody = spark.body;
  spark.body = spark.body.replace(oldSentence, newSentence);
  const delta = [...newSentence].length - [...oldSentence].length;
  const start = [...oldBody.slice(0, oldBody.indexOf(oldSentence))].length;
  const end = start + [...oldSentence].length;
  for (const ref of pack.highlightRefs.filter(r => r.sparkId === spark.id)) {
    if (ref.bodyChecksum !== hash(oldBody)) throw new Error('Stale highlight');
    if (ref.startOffset >= end) { ref.startOffset += delta; ref.endOffset += delta; }
    else if (ref.endOffset > start) throw new Error('Changed highlight needs manual review');
    ref.bodyChecksum = hash(spark.body);
  }
  // Sparks are checksum-bound through the pack and highlight references; they have no entity version record.
  for (const [type, entity] of [['puzzle', puzzle]]) {
    const v = pack.contentVersions.find(v => v.entityType === type && v.entityId === entity.id);
    if (!v) throw new Error('Missing content version');
    v.entityVersion = version;
    v.checksum = canonicalChecksum(entity);
  }
  pack.packVersion = version;
  const pv = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  pv.id = 'candidate-pack-version-agent-edit-01';
  pv.entityVersion = version;
  const checksum = packContentChecksum(pack);
  pv.checksum = checksum;
  const projection = projectLearnerPack(pack);
  const evaluationManifest = buildEvaluationManifest(pack);
  const wordChallenges = bindWordChallenges(source.wordChallenges.map(d => ({
    ...d, pack: { ...d.pack, packVersion: version, checksum },
  })), projection);
  const plan = planReadingGlosses(pack, projection, checksum);
  // Reuse a decision only when its complete span payload and surrounding text remain unchanged.
  // Unmatched spans are withheld pending a new review.
  const previous = new Map(source.decisions.map(d => [d.id, d]));
  const oldSpans = new Map(source.plan.stories.flatMap(story => story.spans.map(s => [s.id, s])));
  const recheckBytes = readFileSync('artifacts/AGENT-EDIT-01/gloss-recheck.json');
  const rechecks = JSON.parse(recheckBytes).reviews;
  if (!Array.isArray(rechecks) || rechecks.length !== 5 || new Set(rechecks.map(r => r.id)).size !== 5)
    throw new Error('Invalid gloss recheck coverage');
  const recheckMap = new Map(rechecks.map(r => [r.id, r]));
  const consumed = new Set();
  const decisions = plan.stories.flatMap(story => story.spans.map(span => {
    const old = oldSpans.get(span.id), decision = previous.get(span.id);
    const body = projection.sparks.find(s => s.id === story.sparkId).body;
    const identical = old && decision && JSON.stringify(old) === JSON.stringify(span)
      && (story.sparkId !== spark.id || (
        [...oldBody].slice(Math.max(0, span.startOffset - 40), span.endOffset + 40).join('') ===
        [...body].slice(Math.max(0, span.startOffset - 40), span.endOffset + 40).join('')));
    if (identical && story.bodyChecksum === decision.bodyChecksum) return decision;
    if (identical) return { ...decision, bodyChecksum: story.bodyChecksum,
      rationale: decision.rationale + ' Unchanged span and local context mechanically rebound to successor.',
      spanSha256: hash(JSON.stringify(span)) };
    const recheck = recheckMap.get(span.id);
    if (recheck) {
      const spanSha256 = hash(JSON.stringify(span));
      if (recheck.bodyChecksum !== story.bodyChecksum || recheck.spanSha256 !== spanSha256 ||
          recheck.targetId !== span.targetId || recheck.surface !== span.surface || recheck.gloss !== span.gloss ||
          JSON.stringify(recheck.evidenceLinkIds) !== JSON.stringify(span.evidenceLinkIds) ||
          JSON.stringify(recheck.sourceIds) !== JSON.stringify(span.sourceIds) ||
          JSON.stringify(recheck.rightsIds) !== JSON.stringify(span.rightsIds) ||
          recheck.decision !== 'accept' || !recheck.reviewerRole || !recheck.rationale ||
          !/^[a-f0-9]{40}$/.test(recheck.sourceRevision ?? '')) throw new Error('Stale gloss recheck: ' + span.id);
      consumed.add(span.id);
      return { id: span.id, bodyChecksum: story.bodyChecksum, spanSha256, decision: 'accept',
        reviewerRole: recheck.reviewerRole, sourceRevision: recheck.sourceRevision,
        rationale: recheck.rationale + ' Independent recheck: artifacts/AGENT-EDIT-01/gloss-recheck.json SHA256 ' + hash(recheckBytes) + '. sourceRevision identifies the baseline, not a review run.' };
    }
    if (!source.decisions[0]?.sourceRevision) throw new Error('Missing source revision');
    return { id: span.id, bodyChecksum: story.bodyChecksum, spanSha256: hash(JSON.stringify(span)),
      decision: 'uncertain', rationale: 'Changed span requires independent review.',
      reviewerRole: 'pending-independent-review', sourceRevision: source.decisions[0].sourceRevision };
  }));
  if (consumed.size !== rechecks.length) throw new Error('Unused gloss recheck');
  const reviewedProjection = applyReadingGlosses(pack, projection, checksum, plan, decisions);
  const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
  if (audit.structuralStatus !== 'pass') throw new Error('Structural audit failed');
  const morphology = { ...source.morphology, packChecksum: checksum };
  const dialogue = { ...source.dialogue, packChecksum: checksum };
  const credits = { ...source.credits, packVersion: version, contentChecksum: checksum };
  const outputs = { 'pack.json': pack, 'projection.json': projection, 'reviewed-projection.json': reviewedProjection,
    'evaluator.json': evaluationManifest, 'word-challenges.json': wordChallenges,
    'morphology-practice.json': morphology, 'dialogue-practice.json': dialogue, 'credits.json': credits,
    'gloss-plan.json': plan, 'gloss-decisions.json': decisions, 'audit.json': audit };
  const files = Object.entries(outputs).map(([name, value]) => ({ name, sha256: hash(JSON.stringify(value) + '\n') }));
  return { outputs, manifest: { formatVersion: 1, issue: 433, status: 'internal-review-required',
    packId: pack.packId, packVersion: version, contentChecksum: checksum,
    sourceManifestSha256: hash(manifestBytes), sourceChecksum: packContentChecksum(source.pack),
    glossRecheckSha256: hash(recheckBytes), files } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { outputs, manifest } = buildAgentEdit01();
  const bytes = JSON.stringify(manifest, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(join(destination, 'manifest.json'), 'utf8') !== bytes) throw new Error('Stale manifest');
    for (const file of manifest.files) if (hash(readFileSync(join(destination, file.name))) !== file.sha256)
      throw new Error('Stale output: ' + file.name);
  } else {
    const dir = process.argv[2];
    if (!dir) throw new Error('Provide new output directory or --check');
    mkdirSync(dir);
    for (const [name, value] of Object.entries(outputs)) writeFileSync(join(dir, name), JSON.stringify(value) + '\n', { flag: 'wx' });
    writeFileSync(join(dir, 'manifest.json'), bytes, { flag: 'wx' });
  }
}
