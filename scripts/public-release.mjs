import { Buffer } from 'node:buffer';
import { packContentChecksum } from './canonical-content.mjs';
import { selectLessonSupport } from './select-lesson-support.ts';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { evaluateRelease as evaluateObservedRelease } from '../tools/content-release/public-v2-gate.mjs';
import { buildEvaluationManifest, projectLearnerPack } from './public-contract-v1.3.mjs';
import { loadCandidatePublicAssets } from './candidate-public-assets.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { applyReadingGlosses, readingGlossEvidenceHash } from './reading-glosses.mjs';
import { projectDialoguePractice } from './dialogue-practice.mjs';
import { validateMorphologyPractice } from './validate-morphology-practice.mjs';
import { validatePublicRightsHistory, validatePublicCredits } from './rights-provenance.mjs';
import process from 'node:process';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const editorKinds = new Set(['editorial', 'morphology-editorial', 'dialogue-editorial', 'scaffold-editorial', 'reading-gloss-editorial']);
const kinds = ['editorial', 'rights', 'privacy', 'qa', 'rollback', 'morphology-editorial', 'morphology-rights', 'dialogue-editorial', 'dialogue-rights', 'scaffold-editorial', 'scaffold-rights', 'reading-gloss-editorial', 'reading-gloss-rights'];

// Hash working bytes, including uncommitted changes, of tracked build inputs.
export function buildFingerprint(root) {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'content/packs/smoke-pack.v1.json', 'content/runtime-word-challenges.json', 'content/morphology-practice.v1.json', 'content/dialogue-practice.v1.json', 'content/rights-lineages.json', 'src', 'public', 'scripts', 'tools', 'skills', 'content/learner-copy', 'content/schema', 'content/reviews', 'artifacts/PACK-04/candidate/pack.json', 'artifacts/FB-02/coverage.json', 'artifacts/FB-02/review-decisions-01.json', 'artifacts/FB-02/review-decisions-02.json', 'vite.config.ts', 'package.json', 'pnpm-lock.yaml', 'tsconfig*.json', 'index.html', 'vercel.json'], { cwd: root }).toString().split('\0').filter(Boolean).sort();
  if (!files.includes('vite.config.ts') || !files.includes('pnpm-lock.yaml')) throw new Error('Build inputs unavailable');
  return hash(JSON.stringify(files.map(file => [file, hash(readFileSync(path.join(root, file)))])));
}

// Cache identity binds both the application and the approved learner assets.
export function publicBuildId(root, metadata) {
  if (!metadata?.projection?.sha256 || !metadata?.evaluator?.sha256) throw new Error('Missing public asset identity');
  return hash(JSON.stringify([buildFingerprint(root), metadata])).slice(0, 12);
}

// The record is an explicit release decision. Identity and truth require independent verification.
export function validatePublicAuthorization({ authorization, resolveArtifact, buildSha256 }) {
  const fail = code => { throw new Error('Public release blocked: ' + code); };
  if (!authorization || ![1, 2].includes(authorization.formatVersion) || authorization.decision !== 'approved' ||
      !nonempty(authorization.authority) || !nonempty(authorization.releaseId)) fail('authorization');
  const subject = authorization.subject;
  const validHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
  if (!subject || !validHash(buildSha256) || subject.buildSha256 !== buildSha256 ||
      !nonempty(subject.contentPath) || !validHash(subject.contentSha256) ||
      !nonempty(subject.reportPath) || !validHash(subject.reportSha256) ||
      !nonempty(subject.bindingsPath) || !validHash(subject.bindingsSha256)) fail('subject');
  const readPin = (file, digest) => {
    let artifact;
    try { artifact = resolveArtifact(file); } catch { fail('missing artifact'); }
    if (!artifact || hash(artifact.bytes) !== digest) fail('stale artifact');
    return artifact.bytes;
  };
  const content = readPin(subject.contentPath, subject.contentSha256);
  const report = readPin(subject.reportPath, subject.reportSha256);
  const bindings = readPin(subject.bindingsPath, subject.bindingsSha256);
  const subjectFields = [subject.contentPath, subject.contentSha256, subject.reportPath, subject.reportSha256,
    subject.bindingsPath, subject.bindingsSha256, subject.buildSha256];
  const candidateBound = authorization.formatVersion === 2;
  if (candidateBound) {
    if (!nonempty(subject.assetManifestPath) || !validHash(subject.assetManifestSha256)) fail('asset manifest');
    readPin(subject.assetManifestPath, subject.assetManifestSha256);
    subjectFields.push(subject.assetManifestPath, subject.assetManifestSha256);
  }
  const subjectSha256 = hash(JSON.stringify(subjectFields));
  const provenancePin = authorization.provenance;
  if (!provenancePin || !nonempty(provenancePin.path) || !validHash(provenancePin.sha256)) fail('rights provenance');
  const provenanceBytes = readPin(provenancePin.path, provenancePin.sha256);
  try { validatePublicRightsHistory(JSON.parse(provenanceBytes), content, file => resolveArtifact(file).bytes); }
  catch { fail('rights provenance'); }
  let creditData, pack, creditsSha256, morphologySha256, dialogueSha256, glossSha256;
  let morphologyData, dialogueData, glossData;
  try { pack = JSON.parse(content); } catch { fail('public credits'); }
  if (candidateBound) {
    let assets;
    try {
      assets = loadCandidatePublicAssets({ manifestPath: subject.assetManifestPath,
        manifestSha256: subject.assetManifestSha256, contentBytes: content, pack,
        projection: projectLearnerPack(pack), resolveArtifact });
    } catch { fail('candidate assets'); }
    ({ creditsSha256, morphologySha256, dialogueSha256, glossSha256 } = assets.evidenceHashes);
    creditData = assets.credits;
    morphologyData = assets.morphology;
    dialogueData = assets.dialogue;
    const glossPath = subject.assetManifestPath.replace(/manifest\.json$/, 'gloss-plan.json');
    try { glossData = JSON.parse(resolveArtifact(glossPath).bytes); } catch { fail('candidate assets'); }
  } else {
    const credits = resolveArtifact('src/assets/credits/public-credits.json');
    if (!credits) fail('missing public credits');
    try { creditData = JSON.parse(credits.bytes); } catch { fail('public credits'); }
    creditsSha256 = hash(credits.bytes);
    const morphology = resolveArtifact('content/morphology-practice.v1.json');
    if (!morphology) fail('missing morphology');
    morphologySha256 = hash(morphology.bytes);
    try { morphologyData = JSON.parse(morphology.bytes); } catch { fail('missing morphology'); }
    const dialogue = resolveArtifact('content/dialogue-practice.v1.json');
    if (!dialogue) fail('missing dialogue');
    dialogueSha256 = hash(dialogue.bytes);
    try { dialogueData = JSON.parse(dialogue.bytes); } catch { fail('missing dialogue'); }
    const glossFiles = ['artifacts/FB-02/coverage.json', 'artifacts/FB-02/review-decisions-01.json',
      'artifacts/FB-02/review-decisions-02.json'].map(file => {
      const artifact = resolveArtifact(file);
      if (!artifact) fail('missing reading gloss evidence');
      return artifact.bytes;
    });
    glossSha256 = readingGlossEvidenceHash(glossFiles);
    try { glossData = JSON.parse(glossFiles[0]); } catch { fail('missing reading gloss evidence'); }
  }
  if (!candidateBound) {
    try { validatePublicCredits(creditData, pack); } catch { fail('public credits'); }
  }
  let scaffold;
  try {
    scaffold = selectLessonSupport({ packId: pack.packId, packVersion: pack.packVersion,
      contentChecksum: packContentChecksum(pack) }, resolveArtifact);
  } catch { fail('invalid scaffold'); }
  const scaffoldSha256 = hash(scaffold.bytes);
  const ids = (items, field) => {
    if (!Array.isArray(items)) return null;
    const values = items.map(item => item?.[field]);
    return values.length && values.every(value => nonempty(value) && value === value.trim())
      && new Set(values).size === values.length ? values : null;
  };
  const support = scaffold.value;
  if (support.schemaVersion !== 1 || support.packId !== pack.packId || support.packVersion !== pack.packVersion ||
      support.contentChecksum !== packContentChecksum(pack) || !support.scaffolds ||
      typeof support.scaffolds !== 'object' || Array.isArray(support.scaffolds)) fail('invalid scaffold');
  const scaffoldIds = Object.keys(support.scaffolds);
  if (scaffoldIds.some(id => !nonempty(id) || id !== id.trim()) ||
      scaffoldIds.some(id => !pack.puzzleInstances?.some(p => p.steps?.some(step => step.id === id)))) fail('invalid scaffold');
  const firstEdition = pack.editions?.[0];
  const firstPuzzle = pack.puzzleInstances?.find(p => p.id === firstEdition?.puzzleInstanceId);
  const firstStepIds = ids(firstPuzzle?.steps, 'id');
  if (!firstStepIds || scaffoldIds.length !== firstStepIds.length ||
      scaffoldIds.some(id => !firstStepIds.includes(id))) fail('invalid scaffold');
  const expectedReviewIds = {
    editorial: ids(pack.editions, 'id'),
    'morphology-editorial': ids(morphologyData?.lessons, 'editionId'),
    'dialogue-editorial': ids(dialogueData?.lessons, 'editionId'),
    'reading-gloss-editorial': (() => {
      if (!Array.isArray(glossData?.stories) || !glossData.stories.length ||
          glossData.stories.some(story => !story || !Array.isArray(story.spans))) return null;
      const spans = glossData.stories.flatMap(story => story.spans);
      return spans.length ? ids(spans, 'id') : [];
    })(),
    'scaffold-editorial': scaffoldIds.length && new Set(scaffoldIds).size === scaffoldIds.length ? scaffoldIds : null,
  };
  // Usability and pilot reports are advisory and do not participate in authorization.
  for (const kind of kinds) {
    const pin = authorization.evidence?.[kind];
    if (!pin || !nonempty(pin.path) || !validHash(pin.sha256)) fail('missing ' + kind);
    const bytes = readPin(pin.path, pin.sha256);
    let record;
    try { record = JSON.parse(bytes); } catch { fail('invalid ' + kind); }
    if (editorKinds.has(kind)) {
      const pin = record.agentReview;
      if (record.qualification !== 'agent-malay-editor' || !pin || !nonempty(pin.path) || !validHash(pin.sha256)) fail('invalid ' + kind);
      let review, skill;
      try {
        review = JSON.parse(readPin(pin.path, pin.sha256));
        skill = resolveArtifact('skills/bm-boleh-malay-editor/SKILL.md');
      } catch { fail('invalid ' + kind); }
      if (!skill || review.formatVersion !== 1 || review.kind !== kind || review.subjectSha256 !== subjectSha256 ||
          review.skillSha256 !== hash(skill.bytes) || review.decision !== 'accepted' ||
          !nonempty(review.authorId) || !nonempty(review.reviewerId) || review.authorId.trim() === review.reviewerId.trim() ||
          !Number.isSafeInteger(review.total) || review.total < (kind === 'reading-gloss-editorial' ? 0 : 1) || review.reviewed !== review.total ||
          review.blockingFindings !== 0) fail('invalid ' + kind);
      const expected = expectedReviewIds[kind];
      if (!expected || !Array.isArray(review.decisions) || review.decisions.length !== expected.length ||
          review.total !== expected.length || review.decisions.some(item => !item || item.decision !== 'accepted' ||
            !nonempty(item.id) || item.blockingFindings !== 0) ||
          new Set(review.decisions.map(item => item.id)).size !== expected.length ||
          review.decisions.some(item => !expected.includes(item.id))) fail('invalid ' + kind);
    }
    if (record.formatVersion !== 1 || record.kind !== kind || record.subjectSha256 !== subjectSha256 ||
        record.decision !== 'approved' || !nonempty(record.authority) ||
        (kind === 'rights' && (record.scope !== 'public-distribution' ||
          record.provenanceSha256 !== provenancePin.sha256 || record.creditsSha256 !== creditsSha256)) ||
        (kind === 'rollback' && !nonempty(record.rollbackTarget)) ||
        (kind.startsWith('reading-gloss-') && record.contentSha256 !== glossSha256) ||
        (kind === 'reading-gloss-rights' && record.scope !== 'public-distribution') ||
        (kind.startsWith('scaffold-') && record.contentSha256 !== scaffoldSha256) ||
        (kind === 'scaffold-rights' && record.scope !== 'public-distribution') ||
        (kind.startsWith('dialogue-') && record.contentSha256 !== dialogueSha256) ||
        (kind === 'dialogue-rights' && record.scope !== 'public-distribution') ||
        (kind.startsWith('morphology-') && record.contentSha256 !== morphologySha256) ||
        (kind === 'morphology-rights' && record.scope !== 'public-distribution')) fail('invalid ' + kind);
  }
  return { content, report, bindings, subject, lessonSupport: support };
}

export function evaluatePublicAuthorization(request) {
  const { resolveArtifact, authorization } = request;
  const { content, report, bindings, subject, lessonSupport } = validatePublicAuthorization(request);
  const fail = code => { throw new Error('Public release blocked: ' + code); };
  let parsedReport, parsedBindings;
  try { parsedReport = JSON.parse(report); parsedBindings = JSON.parse(bindings); } catch { fail('release records'); }
  if (parsedReport.content?.path !== subject.contentPath || parsedReport.content?.sha256 !== subject.contentSha256 ||
      parsedReport.content?.schemaVersion !== '1.3.0') fail('content binding');
  if (parsedReport.reportVersion !== '2.0.0') fail('observed report required');
  const rightsHistory = JSON.parse(resolveArtifact(authorization.provenance.path).bytes);
  if (!nonempty(parsedReport.author?.actorId) || rightsHistory.review.reviewer.id === parsedReport.author.actorId)
    fail('independent rights review');
  const result = evaluateObservedRelease({ report: parsedReport, sourceIssue: parsedBindings.sourceIssue,
    observedHandoff: parsedBindings.observedHandoff,
    resolveArtifact: file => ({ ...resolveArtifact(file), revision: parsedBindings.revisions?.[file] }) });
  if (result.status !== 'release-eligible' || !result.projection) fail('internal integrity ' + result.codes.join(','));
  return { projection: result.projection, pack: JSON.parse(content), lessonSupport };
}

// A separate decision is required for any hosted production build. These
// records bind the decision to a project and exact candidate; independent
// verification of the authority remains a release-owner responsibility.
export function validateLaunchAuthorization({ launch, publicBytes, authorization, buildSha256, projectId }) {
  const fail = () => { throw new Error('Public build requires separate launch authorization'); };
  if (!launch || launch.formatVersion !== 1 || launch.decision !== 'approved'
    || launch.environment !== 'production' || !nonempty(launch.authority)
    || !nonempty(projectId) || launch.projectId !== projectId
    || !nonempty(launch.releaseId) || launch.releaseId !== authorization?.releaseId
    || launch.buildSha256 !== buildSha256 || !/^[a-f0-9]{64}$/.test(buildSha256 ?? '')
    || launch.publicAuthorizationSha256 !== hash(publicBytes)) fail();
}

export async function preparePublicPack(root) {
  const base = realpathSync(root);
  const resolveArtifact = file => {
    if (!nonempty(file) || path.isAbsolute(file) || file.split(/[\\/]/).includes('..')) throw new Error('Unsafe path');
    const full = realpathSync(path.join(base, file));
    if (!full.startsWith(base + path.sep)) throw new Error('Unsafe path');
    return { bytes: readFileSync(full) };
  };
  const hosted = process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV;
  if (hosted && (process.env.VERCEL_ENV !== 'production'
    || (process.env.VERCEL_TARGET_ENV && process.env.VERCEL_TARGET_ENV !== 'production')))
    throw new Error('Public build requires separate launch authorization for Vercel Production');
  const config = JSON.parse(resolveArtifact('content/public-release.json').bytes);
  if (config.formatVersion !== 1 || !nonempty(config.authorization)) throw new Error('Public release disabled');
  const publicBytes = resolveArtifact(config.authorization).bytes;
  const auth = JSON.parse(publicBytes);
  const buildSha256 = buildFingerprint(root);
  if (hosted) {
    const launchConfig = JSON.parse(resolveArtifact('content/production-launch.json').bytes);
    if (launchConfig.formatVersion !== 1 || !nonempty(launchConfig.authorization))
      throw new Error('Public build requires separate launch authorization');
    const launch = JSON.parse(resolveArtifact(launchConfig.authorization).bytes);
    validateLaunchAuthorization({ launch, publicBytes, authorization: auth, buildSha256,
      projectId: process.env.VERCEL_PROJECT_ID });
  }
  const { projection, pack, lessonSupport } = evaluatePublicAuthorization({ authorization: auth, resolveArtifact, buildSha256 });
  const asset = (kind, value) => {
    const bytes = Buffer.from(JSON.stringify(value) + '\n');
    const sha256 = hash(bytes);
    return { path: 'content/learner/' + kind + '-' + sha256 + '.json', sha256, bytes };
  };
  let wordChallenges, enrichedProjection, morphology, dialogue, credits;
  if (auth.formatVersion === 2) {
    const selected = loadCandidatePublicAssets({ manifestPath: auth.subject.assetManifestPath,
      manifestSha256: auth.subject.assetManifestSha256, contentBytes: resolveArtifact(auth.subject.contentPath).bytes,
      pack, projection, resolveArtifact });
    ({ wordChallenges, projection: enrichedProjection, morphology, dialogue, credits } = selected);
  } else {
    wordChallenges = bindWordChallenges(JSON.parse(resolveArtifact('content/runtime-word-challenges.json').bytes), projection);
    morphology = JSON.parse(resolveArtifact('content/morphology-practice.v1.json').bytes);
    validateMorphologyPractice(morphology, wordChallenges);
    dialogue = JSON.parse(resolveArtifact('content/dialogue-practice.v1.json').bytes);
    projectDialoguePractice(dialogue, projection.contentVersionRef.checksum);
    const glossManifest = JSON.parse(resolveArtifact('artifacts/FB-02/coverage.json').bytes);
    const decisions = ['01', '02'].flatMap(part => JSON.parse(resolveArtifact(
      'artifacts/FB-02/review-decisions-' + part + '.json').bytes));
    enrichedProjection = applyReadingGlosses(pack, projection, projection.contentVersionRef.checksum, glossManifest, decisions);
    const legacyCredits = JSON.parse(resolveArtifact('src/assets/credits/public-credits.json').bytes);
    credits = { packId: legacyCredits.packId, packVersion: legacyCredits.packVersion,
      contentChecksum: legacyCredits.contentChecksum, formatChanges: legacyCredits.formatChanges,
      entries: legacyCredits.entries.map(({ title, creator, publisher, license, attribution, sourceUrl, licenseUrl, scopeNotice }) =>
        ({ title, creator, publisher, license, attribution, sourceUrl, licenseUrl, scopeNotice })) };
  }
  const projectionAsset = asset('projection', enrichedProjection);
  const evaluator = asset('evaluator', buildEvaluationManifest(pack));
  return {
    metadata: { storyTopics: Object.fromEntries((pack.arcs ?? []).filter(a => typeof a.title === 'string').map(a => [a.id, a.title])),
    wordChallenges, formatVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentVersionId: projection.contentVersionRef.id, contentChecksum: projection.contentVersionRef.checksum,
    projection: { path: projectionAsset.path, sha256: projectionAsset.sha256 },
    evaluator: { path: evaluator.path, sha256: evaluator.sha256 } }, assets: [projectionAsset, evaluator],
    localPractice: { morphology, dialogue }, sourceCredits: credits,
    lessonSupport };
}
