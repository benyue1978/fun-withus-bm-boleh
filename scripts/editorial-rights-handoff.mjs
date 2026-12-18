import process from 'node:process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

import { validateMorphologyPractice } from './validate-morphology-practice.mjs';
import { projectDialoguePractice } from './dialogue-practice.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const inputs = [
  { path: 'content/morphology-practice.v1.json', sha256: '238a4449138195346fcbf0508b13e76d5e7d8fac8ced7fb91ef26d93835cf481' },
  { path: 'content/dialogue-practice.v1.json', sha256: '788a51176c4592823761e2accdf079629d44da2ec46172365127ddb65db34b77' },
];
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const pending = () => ({
  language: { decision: 'pending', notes: '' },
  culture: { decision: 'pending', notes: '' },
  rights: { decision: 'pending', scope: '', notes: '' },
});
const key = text => hash(text).slice(0, 16);

/** Build a portable review packet from exact pinned bytes. No approval is inferred. */
export function buildHandoff(read = path => readFileSync(path)) {
  const documents = inputs.map(pin => {
    const bytes = read(pin.path);
    assert(hash(bytes) === pin.sha256, 'Stale input: ' + pin.path);
    return JSON.parse(bytes);
  });
  const [morphology, dialogue] = documents;
  assert(morphology.packChecksum === dialogue.packChecksum, 'Pack binding differs');
  validateMorphologyPractice(morphology, morphology.lessons.map(l => ({
    editionId: l.editionId, kind: l.kind, pack: { checksum: morphology.packChecksum },
  })));
  projectDialoguePractice(dialogue, morphology.packChecksum);
  const items = [];
  for (const lesson of morphology.lessons) {
    for (const example of lesson.examples) {
      items.push({
        id: 'morphology/' + lesson.editionId + '/' + key(example.form),
        kind: 'morphology', editionId: lesson.editionId, theme: lesson.theme,
        content: example,
        alternatives: { status: 'unresolved', candidates: [], notes: 'Check contextual variants and allomorphs.' },
        sources: example.sourceIds.map(id => morphology.sources.find(s => s.id === id)),
        decisions: pending(),
      });
    }
  }
  for (const lesson of dialogue.lessons) {
    for (const node of lesson.nodes) {
      for (const choice of node.choices) {
        items.push({
          id: 'dialogue/' + lesson.editionId + '/' + node.id + '/' + key(choice.text),
          kind: 'dialogue-choice', editionId: lesson.editionId, theme: lesson.theme,
          nodeId: node.id, scene: node.scene, content: choice,
          alternatives: { status: 'unresolved', candidates: node.choices.filter(c => c.accepted && c.text !== choice.text).map(c => c.text),
            notes: 'Other accepted responses in this scene are candidates for review, not equivalent translations.' },
          sources: dialogue.sources, decisions: pending(),
        });
      }
    }
  }
  assert(items.filter(i => i.kind === 'morphology').length === 30, 'Expected 30 morphology examples');
  assert(new Set(items.map(i => i.id)).size === items.length, 'Duplicate item ID');
  assert(items.every(i => i.sources.length && i.sources.every(s => s?.id && s.url && s.scope)), 'Missing source scope');
  return {
    formatVersion: 1, purpose: 'editorial-rights-review-template',
    status: 'unapproved', packChecksum: morphology.packChecksum,
    inputs, rightsNotices: documents.map(d => d.rights.notice),
    coverage: { morphologyExamples: 30, dialogueGraphs: dialogue.lessons.length,
      dialogueChoices: items.filter(i => i.kind === 'dialogue-choice').length },
    items,
  };
}

export function serializeHandoff(packet) { return JSON.stringify(packet, null, 2) + '\n'; }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const packet = serializeHandoff(buildHandoff());
  const output = 'artifacts/EXT-02/review-packet.json';
  if (process.argv.includes('--check')) {
    assert(readFileSync(output, 'utf8') === packet, 'Review packet is stale or incomplete');
  } else if (process.argv.includes('--write')) {
    writeFileSync(output, packet);
  } else {
    process.stdout.write(packet);
  }
}
