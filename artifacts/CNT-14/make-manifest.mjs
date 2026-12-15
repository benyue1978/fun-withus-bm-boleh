import process from 'node:process';
import console from 'node:console';
import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const manifestPath = 'artifacts/CNT-14/author-manifest.json';
let hasHistory = false;
try {
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  hasHistory = realpathSync(root) === realpathSync(process.cwd());
} catch {
  // A source archive has no Git history.
}
if (process.argv.includes('--check')) {
  const m = read('artifacts/CNT-14/author-manifest.json');
  for (const item of [...m.dependencies, ...m.outputs]) if (sha(item.path) !== item.sha256) throw Error('Hash mismatch ' + item.path);
  for (const item of hasHistory ? m.dependencies : []) {
    const bytes = execFileSync('git', ['show', item.revision + ':' + item.path], { maxBuffer: 32 * 1024 * 1024 });
    if (createHash('sha256').update(bytes).digest('hex') !== item.sha256) throw Error('Revision mismatch ' + item.path);
  }
  console.log(hasHistory
    ? 'Verified manifest dependencies, Git revisions and outputs'
    : 'Verified manifest dependency and output hashes; Git revision verification requires repository history');
  process.exit(0);
}
const paths = [
  'content/schema/content.schema.v1.2.0.json', 'content/schema/learner-projection.v1.2.0.schema.json',
  'content/schema/evaluation-manifest.v1.2.0.schema.json', 'content/schema/fixtures/v1.2.0/valid-complete-pack.json',
  'content/templates/puzzle-template-contracts.v1.0.0.json', 'src/domain/response-evaluator.ts',
  'scripts/evaluation-manifest.mjs', 'scripts/learner-projection.mjs', 'tools/content-audit/audit.mjs',
  'skills/bm-boleh-content-author/SKILL.md', 'skills/bm-boleh-content-review/SKILL.md',
  'skills/bm-boleh-content-operations/SKILL.md', 'docs/content/workflow-runbook.md',
  'artifacts/CONTENT-OPS-04/runner-contract.json', 'artifacts/CNT-01/author-manifest.json',
  'content/drafts/cnt-01-target-graph.json', 'artifacts/CNT-01/allocation.json',
  ...['04', '06'].flatMap((n) => ['content/drafts/cnt-' + n + '-target-graph.json',
    'artifacts/CNT-' + n + '/allocation.json', 'artifacts/CNT-' + n + '/source-pins.json',
    'artifacts/CNT-' + n + '/source-verification.json', 'artifacts/CNT-' + n + '/review.json']),
  ...['08', '10', '12'].flatMap((n) => [
    'content/drafts/cnt-' + n + (n === '08' || n === '10' ? '-arc3' : '-arc4') + '.json',
    ...['allocation.json', 'source-pins.json', 'source-verification.json', 'review.json'].map((p) => 'artifacts/CNT-' + n + '/' + p),
  ]),
];
const previous = !hasHistory && existsSync(manifestPath) ? read(manifestPath) : null;
const dependencies = paths.map((path) => {
  const pin = previous?.dependencies.find((item) => item.path === path);
  if (!hasHistory && (!pin || pin.sha256 !== sha(path))) throw Error('Archive cannot establish a new revision for ' + path);
  const revision = hasHistory
    ? execFileSync('git', ['log', '-1', '--format=%H', '--', path], { encoding: 'utf8' }).trim()
    : pin.revision;
  if (!revision) throw Error('Missing revision ' + path);
  return { path, sha256: sha(path), revision };
});
const outputPaths = ['content/drafts/cnt-14-arc4.json', ...[
  'copy.json', 'source-pins.json', 'source-verification.json', 'allocation.json', 'arc4-reconciliation.json',
  'graph-report.json', 'authorship.json', 'verification.json', 'build.mjs', 'verify.mjs',
  'verify-sources.py', 'verify-render.mjs', 'render-verification.json', 'word-count.mjs',
  'make-authorship.mjs', 'make-manifest.mjs',
].map((p) => 'artifacts/CNT-14/' + p)];
const reviewed = existsSync('artifacts/CNT-14/review.json');
if (reviewed) outputPaths.push('artifacts/CNT-14/review.json', 'artifacts/CNT-14/verify-review-record.mjs');
const manifest = {
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/149',
  intakeRevision: '611742b86159142ecccec85dc938a315a747b1fa',
  acceptedMergeRevisions: { 'CNT-12': '611742b86159142ecccec85dc938a315a747b1fa' },
  actorId: '/root', roleId: 'content-author', runId: 'not-exposed-by-runtime',
  scope: 'Arc 4 editions 25–28 targets, examples, puzzles and first-transfer prompts',
  schemaVersion: '1.2.0', status: reviewed ? 'agent-reviewed' : 'agent-review-pending', candidateStatus: 'blocked',
  qualifiedMalayEditor: false, learnerValidation: false,
  counts: { targets: 20, examples: 40, puzzles: 4, steps: 20, transferPrompts: 20, typedRoutes: 40, sourceRecords: 20 },
  dependencies, outputs: outputPaths.map((path) => ({ path, sha256: sha(path) })),
  reviewFindings: reviewed ? read('artifacts/CNT-14/review.json').findings.map((f) => ({
    id: f.id, severity: f.severity, disposition: f.disposition === 'fixed' && f.recheck.result === 'verified' ? 'fixed-verified' : f.disposition,
    fixReference: f.fixReference, evidence: f.recheck.evidence,
  })) : [],
  blockers: ['Original copy, context and register unreviewed by a qualified editor',
    'Qualified Malay-editor review, rights clearance and real learner validation remain separate gates',
    'Complete-pack assembly and CNT-15 Sparks remain outstanding'],
  verification: ['node --experimental-strip-types artifacts/CNT-14/build.mjs',
    'python3 artifacts/CNT-14/verify-sources.py', 'node artifacts/CNT-14/make-authorship.mjs',
    'node --experimental-strip-types artifacts/CNT-14/verify.mjs --write',
    'node --experimental-strip-types artifacts/CNT-14/verify-render.mjs --write',
    'node artifacts/CNT-14/make-manifest.mjs', 'node artifacts/CNT-14/make-manifest.mjs --check',
    'shasum -a 256 -c artifacts/CNT-14/SHA256SUMS'],
  limits: 'Lexeme evidence supports bounded lexical senses under CC0. Original text and pragmatic use remain unverified. The synthetic audit harness does not establish release eligibility.',
};
writeFileSync('artifacts/CNT-14/author-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
