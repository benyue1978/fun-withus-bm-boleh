import process from 'node:process';
import console from 'node:console';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
if (process.argv.includes('--check')) {
  const m = read('artifacts/CNT-10/author-manifest.json');
  for (const item of [...m.dependencies, ...m.outputs]) if (sha(item.path) !== item.sha256) throw Error('Hash mismatch ' + item.path);
  for (const item of m.dependencies) {
    const bytes = execFileSync('git', ['show', item.revision + ':' + item.path], { maxBuffer: 32 * 1024 * 1024 });
    if (createHash('sha256').update(bytes).digest('hex') !== item.sha256) throw Error('Revision mismatch ' + item.path);
  }
  console.log('Verified manifest dependencies, revisions and outputs');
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
  'content/drafts/cnt-08-arc3.json', ...['allocation.json', 'source-pins.json', 'source-verification.json', 'review.json']
    .map((p) => 'artifacts/CNT-08/' + p),
];
const dependencies = paths.map((path) => {
  const revision = execFileSync('git', ['log', '-1', '--format=%H', '--', path], { encoding: 'utf8' }).trim();
  if (!revision) throw Error('Missing revision ' + path);
  return { path, sha256: sha(path), revision };
});
const outputPaths = ['content/drafts/cnt-10-arc3.json', ...[
  'copy.json', 'source-pins.json', 'source-verification.json', 'allocation.json', 'arc3-reconciliation.json',
  'graph-report.json', 'authorship.json', 'verification.json', 'build.mjs', 'verify.mjs',
  'verify-sources.py', 'verify-render.mjs', 'render-verification.json', 'word-count.mjs',
  'make-authorship.mjs', 'make-manifest.mjs',
].map((p) => 'artifacts/CNT-10/' + p)];
const reviewed = existsSync('artifacts/CNT-10/review.json');
if (reviewed) outputPaths.push('artifacts/CNT-10/review.json', 'artifacts/CNT-10/verify-review-record.mjs');
const manifest = {
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/145',
  intakeRevision: '7d85009b3dc103c46e1d86c5f5644afdbb021576',
  acceptedMergeRevisions: { 'CNT-08': '7d85009b3dc103c46e1d86c5f5644afdbb021576' },
  actorId: '/root', roleId: 'content-author', runId: 'not-exposed-by-runtime',
  scope: 'Arc 3 editions 18–21 targets, examples, puzzles and first-transfer prompts',
  schemaVersion: '1.2.0', status: reviewed ? 'agent-reviewed' : 'agent-review-pending', candidateStatus: 'blocked',
  qualifiedMalayEditor: false, learnerValidation: false,
  counts: { targets: 20, examples: 40, puzzles: 4, steps: 20, transferPrompts: 20, typedRoutes: 40, sourceRecords: 20 },
  dependencies, outputs: outputPaths.map((path) => ({ path, sha256: sha(path) })),
  reviewFindings: [
    { id: 'CNT10-R1', severity: 'S2', disposition: reviewed ? 'fixed-verified' : 'fixed-awaiting-independent-recheck', priorRevision: '22d2946e16e0e8b8ec51a2a09128ca53519c54e5', evidence: 'Replaced generic rationale and feedback with specific response contrasts for all 20 steps.' },
    { id: 'CNT10-R2', severity: 'S2', disposition: reviewed ? 'fixed-verified' : 'fixed-awaiting-independent-recheck', priorRevision: '22d2946e16e0e8b8ec51a2a09128ca53519c54e5', evidence: 'Reauthored junction, exit and waiting transfers as different communicative tasks.' },
    { id: 'CNT10-R3', severity: 'S2', disposition: reviewed ? 'fixed-verified' : 'fixed-awaiting-independent-recheck', priorRevision: '22d2946e16e0e8b8ec51a2a09128ca53519c54e5', evidence: 'The address model now supplies a fictional address.' },
    { id: 'CNT10-R4', severity: 'S3', disposition: reviewed ? 'fixed-verified' : 'fixed-awaiting-independent-recheck', priorRevision: '5b1ed2119fd39f3456750d6a03ef1008b1c8436d', evidence: 'Ordering feedback now also identifies the position of itu after bas.' },
  ],
  blockers: ['Original copy, context and register unreviewed by a qualified editor',
    'Qualified Malay-editor review, rights clearance and real learner validation remain separate gates',
    'Complete-pack assembly and CNT-11 Sparks remain outstanding'],
  verification: ['node --experimental-strip-types artifacts/CNT-10/build.mjs',
    'python3 artifacts/CNT-10/verify-sources.py', 'node artifacts/CNT-10/make-authorship.mjs',
    'node --experimental-strip-types artifacts/CNT-10/verify.mjs --write',
    'node --experimental-strip-types artifacts/CNT-10/verify-render.mjs --write',
    'node artifacts/CNT-10/make-manifest.mjs', 'node artifacts/CNT-10/make-manifest.mjs --check',
    'shasum -a 256 -c artifacts/CNT-10/SHA256SUMS'],
  limits: 'Lexeme evidence supports bounded lexical senses under CC0. Original text and pragmatic use remain unverified. The synthetic audit harness does not establish release eligibility.',
};
writeFileSync('artifacts/CNT-10/author-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
