import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import console from 'node:console';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const read = p => JSON.parse(readFileSync(p, 'utf8'));
if (process.argv.includes('--check')) {
  const m = read('artifacts/CNT-12/author-manifest.json');
  for (const p of [...m.dependencies, ...m.outputs]) if (sha(p.path) !== p.sha256) throw Error('Hash mismatch ' + p.path);
  for (const p of m.dependencies) {
    const bytes = execFileSync('git', ['show', p.revision + ':' + p.path], { maxBuffer: 32 * 1024 * 1024 });
    if (createHash('sha256').update(bytes).digest('hex') !== p.sha256) throw Error('Revision mismatch ' + p.path);
  }
  console.log('Verified manifest dependencies, revisions and outputs');
  process.exit(0);
}
const paths = [
  'content/schema/content.schema.v1.2.0.json', 'content/schema/learner-projection.v1.2.0.schema.json',
  'content/schema/evaluation-manifest.v1.2.0.schema.json', 'content/schema/fixtures/v1.2.0/valid-complete-pack.json',
  'content/templates/puzzle-template-contracts.v1.0.0.json', 'src/domain/response-evaluator.ts',
  'src/domain/puzzle-attempt.ts', 'scripts/evaluation-manifest.mjs', 'scripts/learner-projection.mjs',
  'tools/content-audit/audit.mjs', 'skills/bm-boleh-content-author/SKILL.md',
  'skills/bm-boleh-content-review/SKILL.md', 'skills/bm-boleh-content-operations/SKILL.md',
  'docs/content/workflow-runbook.md', 'artifacts/CONTENT-OPS-04/runner-contract.json',
  'artifacts/CNT-01/author-manifest.json', 'content/drafts/cnt-01-target-graph.json', 'artifacts/CNT-01/allocation.json',
  ...['04', '06'].flatMap(n => ['content/drafts/cnt-' + n + '-target-graph.json',
    'artifacts/CNT-' + n + '/allocation.json', 'artifacts/CNT-' + n + '/source-pins.json',
    'artifacts/CNT-' + n + '/source-verification.json', 'artifacts/CNT-' + n + '/review.json']),
  ...[['08','arc3'], ['10','arc3']].flatMap(([n,arc]) => ['content/drafts/cnt-' + n + '-' + arc + '.json',
    ...['allocation.json', 'source-pins.json', 'source-verification.json', 'review.json'].map(p => 'artifacts/CNT-' + n + '/' + p)])
];
const dependencies = paths.map(path => {
  const revision = execFileSync('git', ['log', '-1', '--format=%H', '--', path], { encoding: 'utf8' }).trim();
  if (!revision) throw Error('Missing revision ' + path);
  return { path, sha256: sha(path), revision };
});
const outputs = ['content/drafts/cnt-12-arc4.json', ...[
  'copy.json', 'source-pins.json', 'source-verification.json', 'allocation.json', 'arc4-reconciliation.json',
  'graph-report.json', 'authorship.json', 'verification.json', 'build.mjs', 'verify.mjs',
  'verify-sources.py', 'verify-render.mjs', 'render-verification.json', 'word-count.mjs',
  'make-authorship.mjs', 'make-manifest.mjs', 'reconcile.mjs'
].map(p => 'artifacts/CNT-12/' + p)];
const reviewed = existsSync('artifacts/CNT-12/review.json');
if (reviewed) outputs.push('artifacts/CNT-12/review.json', 'artifacts/CNT-12/verify-review-record.mjs');
const manifest = {
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/147',
  intakeRevision: '9906dde0e31459a348e27d3c1d7bd59a34a650d9',
  acceptedMergeRevisions: { 'CNT-10': '9906dde0e31459a348e27d3c1d7bd59a34a650d9' },
  actorId: '/root/content_ops02', roleId: 'content-author', runId: 'not-exposed-by-runtime',
  scope: 'Arc 4 editions 22–24 targets, examples, puzzles and first-transfer prompts',
  schemaVersion: '1.2.0', status: reviewed ? 'agent-reviewed' : 'agent-review-pending', candidateStatus: 'blocked',
  qualifiedMalayEditor: false, learnerValidation: false,
  counts: { targets: 15, examples: 30, puzzles: 3, steps: 15, transferPrompts: 15, typedRoutes: 30, sourceRecords: 15 },
  dependencies, outputs: outputs.map(path => ({ path, sha256: sha(path) })),
  reviewFindings: [{ id: 'CNT12-R1', severity: 'S2',
    priorRevision: 'dba9baa4c7b89bdb7fe6a3ca4d82fbe57b84cb4c',
    disposition: reviewed ? 'fixed-verified' : 'fixed-awaiting-independent-recheck',
    evidence: 'Transfer now asks for help lifting a box when the learner has hand pain.' }],
  blockers: ['Original copy, context and register unreviewed by a qualified editor',
    'Qualified Malay-editor review, rights clearance and real learner validation remain separate gates',
    'Complete-pack assembly and remaining Arc 4 content remain outstanding'],
  verification: ['node --experimental-strip-types artifacts/CNT-12/build.mjs',
    'python3 artifacts/CNT-12/verify-sources.py', 'node artifacts/CNT-12/make-authorship.mjs',
    'node artifacts/CNT-12/reconcile.mjs', 'node --experimental-strip-types artifacts/CNT-12/verify.mjs --write',
    'node --experimental-strip-types artifacts/CNT-12/verify-render.mjs --write',
    'node artifacts/CNT-12/make-manifest.mjs', 'node artifacts/CNT-12/make-manifest.mjs --check',
    'shasum -a 256 -c artifacts/CNT-12/SHA256SUMS'],
  limits: 'Lexeme evidence supports bounded lexical senses under CC0. Original text and pragmatic use remain unverified. The synthetic audit harness does not establish release eligibility.'
};
writeFileSync('artifacts/CNT-12/author-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
