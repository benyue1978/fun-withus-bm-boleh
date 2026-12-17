import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';
import process from 'node:process';
import console from 'node:console';
import { assemblePublicCandidate } from './assemble-public-candidate.mjs';

const [manifestPath, outputPath] = process.argv.slice(2);
if (!manifestPath || !outputPath) throw new Error('Usage: prepare-adaptation-review.mjs MANIFEST NEW_OUTPUT');
const root = realpathSync(process.cwd());
const read = path => {
  const full = realpathSync(resolve(root, path));
  const rel = relative(root, full);
  if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Path outside repository');
  return readFileSync(full);
};
const manifestBytes = read(manifestPath);
const manifest = JSON.parse(manifestBytes);
const batches = manifest.entries.map(entry => JSON.parse(read(entry.batch.path)));
const result = assemblePublicCandidate(manifest.entries, read);
const packet = result.adaptations.map(adaptation => {
  const original = batches.find(batch => batch.pack.editionIds.includes(adaptation.editionId)).pack;
  const puzzle = original.puzzleInstances.find(p => p.id === adaptation.puzzleId);
  const targets = original.targets.filter(t => puzzle.targetIds.includes(t.id));
  const transferPrompts = original.reviewPrompts.filter(p => puzzle.targetIds.includes(p.targetId));
  const records = original.linguisticRecords.filter(r => puzzle.targetIds.includes(r.targetId));
  const subjects = new Set([...targets, ...transferPrompts, ...records, ...puzzle.steps].map(x => x.id));
  const evidenceLinks = original.evidenceLinks.filter(e => subjects.has(e.subjectId));
  const sources = original.sources.filter(s => evidenceLinks.some(e => e.sourceId === s.id));
  const rights = original.rightsRecords.filter(r => sources.some(s => s.rightsRecordIds.includes(r.id)));
  return { editionId: adaptation.editionId, originalPackId: original.packId, adaptation,
    originalPuzzle: puzzle, adaptedPuzzle: result.pack.puzzleInstances.find(p => p.id === adaptation.puzzleId),
    targets, records, transferPrompts, evidenceLinks, sources, rights };
});
const manifestSha256 = createHash('sha256').update(manifestBytes).digest('hex');
writeFileSync(outputPath, JSON.stringify({ formatVersion: 1, manifestSha256,
  candidateChecksum: result.checksum, status: 'independent-review-required', packet }, null, 2) + '\n', { flag: 'wx' });
console.log('Prepared adaptation review packet. Independent assessment remains required.');
