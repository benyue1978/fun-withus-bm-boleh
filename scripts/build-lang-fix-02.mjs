import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { langFixDraft } from './export-lang-fix-01.mjs';
import { applyLangFix02Proposal, SOURCE_COMMIT, SOURCE_CHECKSUM } from './lang-fix-02-transition.mjs';
import { rebindLangFix02StorySpans } from './lang-fix-02-spans.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';
import { buildScopedGlossReview, validateScopedGlossReview } from './review-lang-fix-02-gloss.mjs';
import { auditContentPack } from '../tools/content-audit/public-v1.3.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pins = {
  a: 'a221f57660fc962f3ff6a4eb175c2f15b18d17c52599bb1d677844e4803894cb',
  b: 'd198b3fbd6d8a9af036bff46c44d6804d631110fc28b90dd6e4a769cd8a81919',
  c: 'bdf6f33e191e0cc0b1fca15664089f98d3c86ff76380c461eb5f0163a3cedd11',
  d: 'c4b4d897b8dc800cc54fc9fbb1ba71177d9773cacd83914948a4f7353ddca7b6',
  e: 'dfb3a0f745a7ac391dbaf88cafa2ce41df2585221cbe32f6ba298adb9cbd266c',
  gloss: '7a9c1e995884043619629a9d9fb17a6752eb0d42a58a7686d8cb73f6e931ebd3',
  credits: '11984e14e28161d37fe297b8f5d742eac32270d77be1ae241774bd269bed5116',
};
export const BUILD_VERSION = '1.3.2';
function pinned(root, path, expected) {
  const bytes = readFileSync(resolve(root, path));
  if (hash(bytes) !== expected) throw new Error('Stale pinned input: ' + path);
  return JSON.parse(bytes);
}

// Every individual proposal is checked against the same immutable source.
// The combined pass additionally detects collisions across proposals.
export function applyAcceptedProposals(source, proposals) {
  if (!Array.isArray(proposals) || proposals.length !== 5) throw new Error('Expected five proposals');
  for (const proposal of proposals) applyLangFix02Proposal(source, proposal);
  const combined = { formatVersion: 1, sourceCommit: SOURCE_COMMIT, sourceChecksum: SOURCE_CHECKSUM,
    changes: proposals.flatMap(p => p.changes), deferred: proposals.flatMap(p => p.deferred) };
  return applyLangFix02Proposal(source, combined);
}

function updateUsageEvidence(pack) {
  const target = pack.targets.find(t => t.id === 'l55-t07');
  const note = pack.linguisticRecords.find(r => r.id === 'l55-t07-ling-2');
  const evidence = pack.evidenceLinks.find(e => e.id === 'l55-t07-evidence');
  if (target?.glosses[0]?.text !== 'exactly like that'
    || note?.text !== 'Proposed meaning: is that really right. Check register in the two transfer settings.'
    || evidence?.sourceId !== 'b08-source-pay' || evidence.locator !== 'PDF page 14'
    || !evidence.claim.includes('proposed gloss: is that really right (Only the linked components are attested;'))
    throw new Error('Unexpected target evidence binding');
  note.text = 'Proposed meaning: exactly like that. Check register in the two transfer settings.';
  evidence.claim = evidence.claim.replace('proposed gloss: is that really right', 'proposed gloss: exactly like that');
}

function reversion(pack, original) {
  const entities = { arc: pack.arcs, edition: pack.editions, target: pack.targets,
    puzzle: pack.puzzleInstances, spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
  const oldEntities = { arc: original.arcs, edition: original.editions, target: original.targets,
    puzzle: original.puzzleInstances, spark: original.sparks, reviewPrompt: original.reviewPrompts };
  pack.packVersion = BUILD_VERSION;
  for (const version of pack.contentVersions) {
    if (version.entityType === 'pack') continue;
    const entity = entities[version.entityType]?.find(e => e.id === version.entityId);
    const old = oldEntities[version.entityType]?.find(e => e.id === version.entityId);
    if (!entity || !old) throw new Error('Unknown versioned entity');
    if (canonicalChecksum(entity) !== canonicalChecksum(old)) {
      version.entityVersion = BUILD_VERSION;
      version.checksum = canonicalChecksum(entity);
    } else if (version.checksum !== canonicalChecksum(entity)) throw new Error('Stale unchanged entity version');
  }
  const version = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  if (!version) throw new Error('Missing pack version');
  version.id = 'candidate-pack-version-lang-fix-02';
  version.entityVersion = BUILD_VERSION;
  version.checksum = packContentChecksum(pack);
  return version.checksum;
}

export function buildLangFix02(root = process.cwd()) {
  const draft = langFixDraft(root);
  const proposals = Object.entries(pins).filter(([key]) => /^[a-e]$/.test(key))
    .map(([key, sha]) => pinned(root, 'content/overrides/lang-fix-02-' + key + '.json', sha));
  const aOnly = rebindLangFix02StorySpans(draft.pack, applyLangFix02Proposal(draft.pack, proposals[0]));
  const pack = applyAcceptedProposals(draft.pack, proposals);
  // Only A changes story bodies. Rebinding uses the separately pinned A-only
  // proposal and never moves references based on unrelated text changes.
  if (canonicalChecksum(pack.sparks) !== canonicalChecksum(aOnly.sparks))
    throw new Error('Unexpected story change outside A');
  pack.highlightRefs = aOnly.highlightRefs;
  updateUsageEvidence(pack);
  if (canonicalChecksum(pack.sources) !== canonicalChecksum(draft.pack.sources)
    || canonicalChecksum(pack.rightsRecords) !== canonicalChecksum(draft.pack.rightsRecords))
    throw new Error('Source or rights changed');
  const checksum = reversion(pack, draft.pack);
  const projection = projectLearnerPack(pack);
  const evaluationManifest = buildEvaluationManifest(pack);
  const wordChallenges = bindWordChallenges(draft.wordChallenges.map(d => ({
    ...d, pack: { ...d.pack, packVersion: BUILD_VERSION, checksum },
  })), projection);

  const scoped = pinned(root, 'artifacts/LANG-FIX-02-GLOSS/decisions.json', pins.gloss);
  validateScopedGlossReview(scoped, buildScopedGlossReview(root));
  const plan = planReadingGlosses(pack, projection, checksum);
  const fresh = new Map(scoped.decisions.map(({ id, bodyChecksum, spanSha256, decision, rationale, reviewerRole, sourceRevision }) =>
    [id, { id, bodyChecksum, spanSha256, decision, rationale, reviewerRole, sourceRevision }]));
  const historical = new Map(draft.decisions.map(d => [d.id, d]));
  const scope = new Set(scoped.scope);
  const decisions = plan.stories.flatMap(story => story.spans.map(span => {
    const record = (scope.has(story.editionId) ? fresh : historical).get(span.id);
    if (!record || record.bodyChecksum !== story.bodyChecksum || record.spanSha256 !== hash(JSON.stringify(span)))
      throw new Error('Unreviewed or stale occurrence: ' + span.id);
    return record;
  }));
  const reviewedProjection = applyReadingGlosses(pack, projection, checksum, plan, decisions);
  const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
  if (audit.structuralStatus !== 'pass') throw new Error('Candidate structural audit failed');

  const morphology = { ...draft.morphology, packChecksum: checksum };
  const dialogue = { ...draft.dialogue, packChecksum: checksum };
  const credits = pinned(root, 'src/assets/credits/source-credits.json', pins.credits);
  if (credits.packId !== pack.packId || credits.contentChecksum !==
    '2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c')
    throw new Error('Stale credit baseline');
  // Credit entries, licenses and scope are unchanged. Only the candidate
  // binding changes; no public-distribution authorization is generated.
  credits.packVersion = BUILD_VERSION;
  credits.contentChecksum = checksum;
  const metadata = { packId: pack.packId, packVersion: BUILD_VERSION, contentChecksum: checksum };
  return { pack, projection, reviewedProjection, evaluationManifest, wordChallenges,
    morphology, dialogue, credits, plan, decisions, audit, metadata };
}

export function buildArtifacts(root = process.cwd()) {
  const candidate = buildLangFix02(root);
  const outputs = {
    'pack.json': candidate.pack, 'projection.json': candidate.projection,
    'reviewed-projection.json': candidate.reviewedProjection,
    'evaluator.json': candidate.evaluationManifest, 'word-challenges.json': candidate.wordChallenges,
    'morphology-practice.json': candidate.morphology, 'dialogue-practice.json': candidate.dialogue,
    'credits.json': candidate.credits, 'gloss-plan.json': candidate.plan,
    'gloss-decisions.json': candidate.decisions, 'audit.json': candidate.audit,
  };
  const files = Object.entries(outputs).map(([name, value]) => ({
    name, sha256: hash(JSON.stringify(value) + '\n'),
  }));
  return { outputs, manifest: { formatVersion: 1, issue: 378, status: 'internal-review-required',
    ...candidate.metadata, sourceCommit: SOURCE_COMMIT, sourceChecksum: SOURCE_CHECKSUM,
    inputSha256: pins, files } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { outputs, manifest } = buildArtifacts();
  const path = 'artifacts/LANG-FIX-02-BUILD/manifest.json';
  const bytes = JSON.stringify(manifest, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== bytes) throw new Error('Stale build manifest');
    const dir = 'artifacts/LANG-FIX-02-BUILD/candidate';
    if (readFileSync(join(dir, 'manifest.json'), 'utf8') !== bytes) throw new Error('Stale candidate manifest');
    for (const file of manifest.files) {
      if (hash(readFileSync(join(dir, file.name))) !== file.sha256) throw new Error('Stale candidate file: ' + file.name);
    }
  } else if (process.argv.includes('--write-manifest')) writeFileSync(path, bytes);
  else {
    const destination = process.argv[2];
    if (!destination) throw new Error('Provide a new output directory, --check or --write-manifest');
    mkdirSync(destination);
    for (const [name, value] of Object.entries(outputs))
      writeFileSync(join(destination, name), JSON.stringify(value) + '\n', { flag: 'wx' });
    writeFileSync(join(destination, 'manifest.json'), bytes, { flag: 'wx' });
  }
}
