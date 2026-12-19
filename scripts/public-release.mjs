import { Buffer } from 'node:buffer';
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
const kinds = ['editorial', 'rights', 'pilot', 'privacy', 'qa', 'rollback', 'morphology-editorial', 'morphology-rights', 'dialogue-editorial', 'dialogue-rights', 'scaffold-editorial', 'scaffold-rights', 'reading-gloss-editorial', 'reading-gloss-rights'];

// Hash working bytes, including uncommitted changes, of tracked build inputs.
export function buildFingerprint(root) {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'content/packs/smoke-pack.v1.json', 'content/runtime-word-challenges.json', 'content/morphology-practice.v1.json', 'content/dialogue-practice.v1.json', 'content/rights-lineages.json', 'src', 'public', 'scripts', 'tools', 'content/schema', 'content/reviews', 'artifacts/PACK-04/candidate/pack.json', 'artifacts/FB-02/coverage.json', 'artifacts/FB-02/review-decisions-01.json', 'artifacts/FB-02/review-decisions-02.json', 'vite.config.ts', 'package.json', 'pnpm-lock.yaml', 'tsconfig*.json', 'index.html', 'vercel.json'], { cwd: root }).toString().split('\0').filter(Boolean).sort();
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
  } else {
    const credits = resolveArtifact('src/assets/credits/public-credits.json');
    if (!credits) fail('missing public credits');
    try { creditData = JSON.parse(credits.bytes); } catch { fail('public credits'); }
    creditsSha256 = hash(credits.bytes);
    const morphology = resolveArtifact('content/morphology-practice.v1.json');
    if (!morphology) fail('missing morphology');
    morphologySha256 = hash(morphology.bytes);
    const dialogue = resolveArtifact('content/dialogue-practice.v1.json');
    if (!dialogue) fail('missing dialogue');
    dialogueSha256 = hash(dialogue.bytes);
    const glossFiles = ['artifacts/FB-02/coverage.json', 'artifacts/FB-02/review-decisions-01.json',
      'artifacts/FB-02/review-decisions-02.json'].map(file => {
      const artifact = resolveArtifact(file);
      if (!artifact) fail('missing reading gloss evidence');
      return artifact.bytes;
    });
    glossSha256 = readingGlossEvidenceHash(glossFiles);
  }
  if (!candidateBound) {
    try { validatePublicCredits(creditData, pack); } catch { fail('public credits'); }
  }
  const scaffold = resolveArtifact('src/learner/beginner-scaffolds.ts');
  if (!scaffold) fail('missing scaffold');
  const scaffoldSha256 = hash(scaffold.bytes);
  for (const kind of kinds) {
    const pin = authorization.evidence?.[kind];
    if (!pin || !nonempty(pin.path) || !validHash(pin.sha256)) fail('missing ' + kind);
    const bytes = readPin(pin.path, pin.sha256);
    let record;
    try { record = JSON.parse(bytes); } catch { fail('invalid ' + kind); }
    if (record.formatVersion !== 1 || record.kind !== kind || record.subjectSha256 !== subjectSha256 ||
        record.decision !== 'approved' || !nonempty(record.authority) ||
        (kind === 'editorial' && record.qualification !== 'qualified-malay-editor') ||
        (kind === 'rights' && (record.scope !== 'public-distribution' ||
          record.provenanceSha256 !== provenancePin.sha256 || record.creditsSha256 !== creditsSha256)) ||
        (kind === 'rollback' && !nonempty(record.rollbackTarget)) ||
        (kind.startsWith('reading-gloss-') && record.contentSha256 !== glossSha256) ||
        (kind === 'reading-gloss-editorial' && record.qualification !== 'qualified-malay-editor') ||
        (kind === 'reading-gloss-rights' && record.scope !== 'public-distribution') ||
        (kind.startsWith('scaffold-') && record.contentSha256 !== scaffoldSha256) ||
        (kind === 'scaffold-editorial' && record.qualification !== 'qualified-malay-editor') ||
        (kind === 'scaffold-rights' && record.scope !== 'public-distribution') ||
        (kind.startsWith('dialogue-') && record.contentSha256 !== dialogueSha256) ||
        (kind === 'dialogue-editorial' && record.qualification !== 'qualified-malay-editor') ||
        (kind === 'dialogue-rights' && record.scope !== 'public-distribution') ||
        (kind.startsWith('morphology-') && record.contentSha256 !== morphologySha256) ||
        (kind === 'morphology-editorial' && record.qualification !== 'qualified-malay-editor') ||
        (kind === 'morphology-rights' && record.scope !== 'public-distribution')) fail('invalid ' + kind);
  }
  return { content, report, bindings, subject };
}

export function evaluatePublicAuthorization(request) {
  const { resolveArtifact, authorization } = request;
  const { content, report, bindings, subject } = validatePublicAuthorization(request);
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
  return { projection: result.projection, pack: JSON.parse(content) };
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
  const { projection, pack } = evaluatePublicAuthorization({ authorization: auth, resolveArtifact, buildSha256 });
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
    localPractice: { morphology, dialogue }, sourceCredits: credits };
}
