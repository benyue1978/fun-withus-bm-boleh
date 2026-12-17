import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { evaluateRelease } from '../tools/content-release/public-v1.3-gate.mjs';
import { evaluateRelease as evaluateObservedRelease } from '../tools/content-release/public-v2-gate.mjs';
import { buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import process from 'node:process';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const kinds = ['editorial', 'rights', 'pilot', 'privacy', 'qa', 'rollback'];

// Hash working bytes, including uncommitted changes, of tracked build inputs.
export function buildFingerprint(root) {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'content/packs/smoke-pack.v1.json', 'content/runtime-word-challenges.json', 'src', 'public', 'scripts', 'tools', 'content/schema', 'content/reviews/review-report.v2.schema.json', 'vite.config.ts', 'package.json', 'pnpm-lock.yaml', 'tsconfig*.json', 'index.html', 'vercel.json'], { cwd: root }).toString().split('\0').filter(Boolean).sort();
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
  if (!authorization || authorization.formatVersion !== 1 || authorization.decision !== 'approved' ||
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
  const subjectSha256 = hash(JSON.stringify([subject.contentPath, subject.contentSha256,
    subject.reportPath, subject.reportSha256, subject.bindingsPath, subject.bindingsSha256, subject.buildSha256]));
  for (const kind of kinds) {
    const pin = authorization.evidence?.[kind];
    if (!pin || !nonempty(pin.path) || !validHash(pin.sha256)) fail('missing ' + kind);
    const bytes = readPin(pin.path, pin.sha256);
    let record;
    try { record = JSON.parse(bytes); } catch { fail('invalid ' + kind); }
    if (record.formatVersion !== 1 || record.kind !== kind || record.subjectSha256 !== subjectSha256 ||
        record.decision !== 'approved' || !nonempty(record.authority) ||
        (kind === 'editorial' && record.qualification !== 'qualified-malay-editor') ||
        (kind === 'rights' && record.scope !== 'public-distribution') ||
        (kind === 'rollback' && !nonempty(record.rollbackTarget))) fail('invalid ' + kind);
  }
  return { content, report, bindings, subject };
}

export function evaluatePublicAuthorization(request) {
  const { resolveArtifact } = request;
  const { content, report, bindings, subject } = validatePublicAuthorization(request);
  const fail = code => { throw new Error('Public release blocked: ' + code); };
  let parsedReport, parsedBindings;
  try { parsedReport = JSON.parse(report); parsedBindings = JSON.parse(bindings); } catch { fail('release records'); }
  if (parsedReport.content?.path !== subject.contentPath || parsedReport.content?.sha256 !== subject.contentSha256 ||
      parsedReport.content?.schemaVersion !== '1.3.0') fail('content binding');
  const evaluate = parsedReport.reportVersion === '2.0.0' ? evaluateObservedRelease : evaluateRelease;
  const result = evaluate({ report: parsedReport, sourceIssue: parsedBindings.sourceIssue,
    observedHandoff: parsedBindings.observedHandoff,
    resolveArtifact: file => ({ ...resolveArtifact(file), revision: parsedBindings.revisions?.[file] }) });
  if (result.status !== 'release-eligible' || !result.projection) fail('internal integrity ' + result.codes.join(','));
  return { projection: result.projection, pack: JSON.parse(content) };
}

export async function preparePublicPack(root) {
  if (process.env.VERCEL_ENV === 'production') throw new Error('Public build requires separate launch authorization');
  const base = realpathSync(root);
  const resolveArtifact = file => {
    if (!nonempty(file) || path.isAbsolute(file) || file.split(/[\\/]/).includes('..')) throw new Error('Unsafe path');
    const full = realpathSync(path.join(base, file));
    if (!full.startsWith(base + path.sep)) throw new Error('Unsafe path');
    return { bytes: readFileSync(full) };
  };
  const config = JSON.parse(resolveArtifact('content/public-release.json').bytes);
  if (config.formatVersion !== 1 || !nonempty(config.authorization)) throw new Error('Public release disabled');
  const auth = JSON.parse(resolveArtifact(config.authorization).bytes);
  const { projection, pack } = evaluatePublicAuthorization({ authorization: auth, resolveArtifact, buildSha256: buildFingerprint(root) });
  const asset = (kind, value) => {
    const bytes = Buffer.from(JSON.stringify(value) + '\n');
    const sha256 = hash(bytes);
    return { path: 'content/learner/' + kind + '-' + sha256 + '.json', sha256, bytes };
  };
  const wordChallenges = bindWordChallenges(JSON.parse(resolveArtifact('content/runtime-word-challenges.json').bytes), projection);
  const projectionAsset = asset('projection', projection);
  const evaluator = asset('evaluator', buildEvaluationManifest(pack));
  return { metadata: { wordChallenges, formatVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentVersionId: projection.contentVersionRef.id, contentChecksum: projection.contentVersionRef.checksum,
    projection: { path: projectionAsset.path, sha256: projectionAsset.sha256 },
    evaluator: { path: evaluator.path, sha256: evaluator.sha256 } }, assets: [projectionAsset, evaluator] };
}
