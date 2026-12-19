import process from "node:process";
import console from "node:console";

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { langFixDraft } from './export-lang-fix-01.mjs';

const root = process.cwd();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const { pack, metadata } = langFixDraft(root);
// One lesson per arc, changed ordering examples and synthesis endpoints.
const ids = ['l01', 'l03', 'l14', 'l21', 'l28', 'l35', 'l38', 'l42', 'l49', 'l56', 'l57', 'l60'];
const lessons = ids.map(id => {
  const edition = pack.editions.find(e => e.id === id);
  const puzzle = pack.puzzleInstances.find(p => p.id === edition?.puzzleInstanceId && p.editionId === id);
  const story = pack.sparks.find(s => s.id === edition?.sparkId && s.editionId === id);
  if (!edition || !puzzle || !story) throw new Error('Missing sample binding ' + id);
  const targets = [...new Set(puzzle.steps.map(s => s.targetId))].map(targetId => {
    const target = pack.targets.find(t => t.id === targetId);
    if (!target) throw new Error('Missing target ' + targetId);
    return target;
  });
  const transfers = pack.reviewPrompts.filter(p => edition.reviewPromptIds.includes(p.id));
  return { edition, puzzle, targets, story, transfers };
});
const sample = { formatVersion: 1, purpose: 'internal-blind-review', contentChecksum: metadata.contentChecksum,
  sourceCommit: '13be8b5cef9746e448b656c66e0a754375e96246', lessons };
const bytes = JSON.stringify(sample, null, 2) + '\n';
const path = 'artifacts/REVIEW-QA-02/sample.json';
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== bytes) throw new Error('Sample differs from current pinned draft');
} else writeFileSync(path, bytes);
console.log(hash(bytes) + ' ' + path);
