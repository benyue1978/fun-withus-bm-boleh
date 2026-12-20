import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';

const base = 'artifacts/AGENT-EDIT-01/candidate/';
const out = 'artifacts/RELEASE-GLOSS-FIX-01/';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => JSON.parse(readFileSync(base + name + '.json'));
const pins = {
  pack: 'f46dc73f420faf8a8b41062fea3b793cd0b100862fc5266c262f606352698bf5',
  projection: '416ef48e56ac15b55e086af0ccba52df90c2ca3335c95cd67f1556ecce54197e',
  'gloss-plan': '7c9049c128055c473a628c35f5d363b01f237399764748564c85624332b493a7',
  'gloss-decisions': 'b1f605d5c41fcc7c17bdc97d7804661b4c8630a2a1a54abd8a06c6ab8889c453',
  manifest: 'f1d0e0b06f865614c587fe151c18f6936dba9604b1dc796d9569d5d5bf732334'
};
export function build() {
  for (const [name, pin] of Object.entries(pins)) {
    if (sha(readFileSync(base + name + '.json')) !== pin) throw Error('Unexpected input ' + name);
  }
  const pack = read('pack'), projection = read('projection');
  const original = read('gloss-plan'), decisions = read('gloss-decisions');
  const corrections = [
    ['l24-spark-gloss-804', 'l24-t02', 'short in height', 'short', 'G01-01: pendek describes short hair in rambut pendek.'],
    ['l53-spark-gloss-430', 'l53-t05', 'just now', 'had just', 'G02-01: baru sahaja marks a recent arrival in a past narrative.']
  ];
  for (const [, targetId, before, after] of corrections) {
    for (const collection of [pack.targets, projection.targets]) {
      const gloss = collection.find(t => t.id === targetId)?.glosses.find(g => g.locale === 'en');
      if (gloss?.text !== before) throw Error('Unexpected gloss');
      gloss.text = after;
    }
  }
  const plan = planReadingGlosses(pack, projection, original.packChecksum);
  for (const [id, , , after, rationale] of corrections) {
    const span = plan.stories.flatMap(s => s.spans).find(s => s.id === id);
    const decision = decisions.find(d => d.id === id);
    if (span?.gloss !== after || !decision || decision.decision === 'accept') throw Error('Unexpected decision');
    Object.assign(decision, {
      decision: 'accept', rationale: 'Proposed correction following independent finding ' + rationale + ' Independent recheck pending.',
      reviewerRole: 'gloss-fix-author', spanSha256: sha(JSON.stringify(span))
    });
  }
  const otherSpan = plan.stories.flatMap(s => s.spans).find(s => s.id === 'l24-spark-gloss-319');
  const otherDecision = decisions.find(d => d.id === otherSpan.id);
  if (otherSpan.gloss !== 'short' || otherDecision.decision !== 'accept') throw Error('Unexpected related span');
  Object.assign(otherDecision, {
    rationale: 'Shared pendek gloss shortened to “short” following G01-01. Independent recheck pending.',
    reviewerRole: 'gloss-fix-author', spanSha256: sha(JSON.stringify(otherSpan))
  });
  const reviewed = applyReadingGlosses(pack, projection, original.packChecksum, plan, decisions);
  return { 'gloss-plan.json': plan, 'gloss-decisions.json': decisions, 'reviewed-projection.json': reviewed };
}
export function serialized() {
  return Object.fromEntries(Object.entries(build()).map(([name, value]) => [name, JSON.stringify(value, null, 2) + '\n']));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, bytes] of Object.entries(serialized())) {
    if (process.argv.includes('--check')) {
      if (readFileSync(out + name, 'utf8') !== bytes) throw Error('Stale output ' + name);
    } else writeFileSync(out + name, bytes);
    process.stdout.write(name + ' ' + sha(bytes) + '\n');
  }
}
