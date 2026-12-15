import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import console from 'node:console';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const read = p => JSON.parse(readFileSync(p,'utf8'));
const path = 'artifacts/CNT-16/author-manifest.json';
let history = false;
try {
 const root = execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
 history = realpathSync(root) === realpathSync(process.cwd());
} catch { /* source archive */ }
if (process.argv.includes('--check')) {
 const m=read(path);
 for(const d of [...m.dependencies,...m.integrationEvidence,...m.outputs]) if(sha(d.path)!==d.sha256) throw Error('Hash mismatch '+d.path);
 if(history) for(const d of [...m.dependencies,...m.integrationEvidence]) {
  const b=execFileSync('git',['show',d.revision+':'+d.path],{maxBuffer:32*1024*1024});
  if(createHash('sha256').update(b).digest('hex')!==d.sha256) throw Error('Revision mismatch '+d.path);
 }
 console.log(history?'Verified manifest hashes and Git revisions':'Verified archive hashes; Git revision verification requires history');
 process.exit(0);
}
const graphs=['cnt-01-target-graph','cnt-04-target-graph','cnt-06-target-graph','cnt-03-puzzles-transfer',
 'cnt-05-puzzles-sparks','cnt-07-puzzles-sparks','cnt-08-arc3','cnt-10-arc3','cnt-12-arc4','cnt-14-arc4'];
const paths=[
 'content/schema/content.schema.v1.2.0.json','content/schema/learner-projection.v1.2.0.schema.json',
 'content/schema/evaluation-manifest.v1.2.0.schema.json','content/schema/fixtures/v1.2.0/valid-complete-pack.json',
 'content/templates/puzzle-template-contracts.v1.0.0.json','src/domain/response-evaluator.ts',
 'scripts/evaluation-manifest.mjs','scripts/learner-projection.mjs','scripts/canonical-content.mjs',
 'tools/content-audit/audit.mjs','skills/bm-boleh-content-author/SKILL.md',
 'skills/bm-boleh-content-review/SKILL.md','skills/bm-boleh-content-operations/SKILL.md',
 'docs/content/workflow-runbook.md','artifacts/CONTENT-OPS-04/runner-contract.json',
 ...graphs.map(n=>'content/drafts/'+n+'.json'),
 ...['01','03','04','05','06','07','08','10','12','14'].map(n=>'artifacts/CNT-'+n+'/author-manifest.json'),
 ...['04','06','08','12','14'].flatMap(n=>['source-pins.json','source-verification.json','review.json'].map(f=>'artifacts/CNT-'+n+'/'+f)),
 'artifacts/CNT-07/review.json'
];
const old=!history&&existsSync(path)?read(path):null;
const dependencies=paths.map(p=>{
 const pin=old?.dependencies.find(d=>d.path===p);
 if(!history&&(!pin||pin.sha256!==sha(p))) throw Error('Cannot establish archive revision '+p);
 const revision=history?execFileSync('git',['log','-1','--format=%H','--',p],{encoding:'utf8'}).trim():pin.revision;
 if(!revision)throw Error('Missing revision '+p);
 return {path:p,sha256:sha(p),revision};
});
const outputs=['content/drafts/cnt-16-capstones.json',...[
 'copy.json','source-references.json','source-verification.json','allocation.json','graph-report.json','authorship.json',
 'verification.json','render-verification.json','build.mjs','verify.mjs','verify-render.mjs','verify-sources.py',
 'word-count.mjs','make-authorship.mjs','make-manifest.mjs','template-balance-recheck.json'
].map(p=>'artifacts/CNT-16/'+p)];
const reviewed=existsSync('artifacts/CNT-16/review.json');
if(reviewed)outputs.push('artifacts/CNT-16/review.json','artifacts/CNT-16/verify-review-record.mjs');
const integrationEvidence=['content/overrides/cnt-19-template-balance.json',
 'artifacts/CNT-19/apply.mjs','artifacts/CNT-19/verification.json','artifacts/CNT-19/review.json']
 .map(p=>({path:p,sha256:sha(p),revision:'fa97d74b75e5c91027405f954f9418349ea1e07b'}));
if(integrationEvidence[0].sha256!=='0904c73d58ee6d71aa3479aa73ab97b2ae8a350b85060ba2af94d3a88141d115')
 throw Error('Unexpected CNT-19 overlay');
const manifest={sourceIssue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/151',
 intakeRevision:'fee62bc3d6fafb971ca368a9abd2338bd452d79b',acceptedMergeRevisions:{'CNT-14':'fee62bc3d6fafb971ca368a9abd2338bd452d79b'},
 actorId:'/root/content_ops02',roleId:'content-author',runId:'not-exposed-by-runtime',
 scope:'Synthesis editions 29–30, ten steps reusing existing targets',
 schemaVersion:'1.2.0',status:reviewed?'agent-reviewed':'agent-review-pending',candidateStatus:'blocked',
 qualifiedMalayEditor:false,learnerValidation:false,
 counts:{puzzles:2,steps:10,reusedTargets:10,newTargets:0,newFirstTransferPrompts:0,typedRoutes:20},
 dependencies,integrationEvidence,outputs:outputs.map(p=>({path:p,sha256:sha(p)})),
 reviewFindings:reviewed?read('artifacts/CNT-16/review.json').findings.map(f=>({
  id:f.id,severity:f.severity,disposition:f.disposition==='fixed'&&f.recheck.result==='verified'?'fixed-verified':f.disposition,
  fixReference:f.fixReference,evidence:f.recheck.evidence})):[],
 blockers:['Qualified Malay review, original rights clearance and real learner validation remain separate gates.',
  'Accepted CNT-19 overlay plus two matching capstones yields 7/7/8/8. Full-pack release evaluation remains outstanding.'],
 verification:['node --experimental-strip-types artifacts/CNT-16/build.mjs','python3 artifacts/CNT-16/verify-sources.py',
  'node artifacts/CNT-16/make-authorship.mjs','node --experimental-strip-types artifacts/CNT-16/verify.mjs --write',
  'node --experimental-strip-types artifacts/CNT-16/verify-render.mjs --write',
  'node artifacts/CNT-16/make-manifest.mjs','node artifacts/CNT-16/make-manifest.mjs --check',
  'shasum -a 256 -c artifacts/CNT-16/SHA256SUMS'],
 limits:'Lexical facts are sourced from accepted structured Lexeme records. Original synthesis wording remains provisional. No full-pack release eligibility is claimed.'};
writeFileSync(path,JSON.stringify(manifest,null,2)+'\n');
