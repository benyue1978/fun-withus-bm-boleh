import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { isDeepStrictEqual } from 'node:util';
import { readArtifact, sha256 } from './coordinate.mjs';
import { auditContentPack } from '../content-audit/audit.mjs';
import { evaluateRelease } from '../content-release/gate.mjs';

const packetPath = process.argv[2];
if (!packetPath) throw new Error('Pass the replay packet path');
const originalPath = 'artifacts/CONTENT-OPS-01/sample-author-packet.v1.2.0.json';
const packetBytes = readArtifact(packetPath);
const packet = JSON.parse(packetBytes);
const originalBytes = readArtifact(originalPath);
const original = JSON.parse(originalBytes);
if (!isDeepStrictEqual(packet.authoredPatch, original.authoredPatch) || !isDeepStrictEqual(packet.scope, original.scope)
    || !isDeepStrictEqual(packet.inputs, original.inputs) || !isDeepStrictEqual(packet.schemaBinding, original.schemaBinding))
  throw new Error('Replay changes content or source bindings; a new authoring workflow is required');
const dir = mkdtempSync(path.join(os.tmpdir(), 'bm-boleh-replay-'));
try {
  execFileSync(process.execPath, ['artifacts/CONTENT-OPS-01/build-sample.mjs', '--out', dir], { stdio: 'pipe' });
  const load = (p) => JSON.parse(readFileSync(path.join(dir, p), 'utf8'));
  const pack = load('sample-pack.v1.2.0.json');
  const projection = load('learner-projection.v1.2.0.json');
  const evaluationManifest = load('evaluation-manifest.v1.2.0.json');
  const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
  // The replay review covers the packet, not the generated full pack.
  // Without a pack-bound review the release gate must fail closed.
  const gate = evaluateRelease({ report: null, sourceIssue: packet.sourceIssue,
    resolveArtifact: () => { throw new Error('No pack-bound review'); } });
  const evidence = {
    format: 'bm-boleh-replayed-source-audit', fixtureOnly: true, packetPath, packetSha256: sha256(packetBytes),
    originalPath, originalSha256: sha256(originalBytes), sourceIssue: packet.sourceIssue, originalSourceIssue: original.sourceIssue, structuralStatus: audit.structuralStatus,
    candidateStatus: audit.candidateStatus, errorIds: audit.errorIds, blockerIds: audit.blockerIds,
    eligibility: { status: gate.status, codes: gate.codes, reason: 'No pack-bound review or cleared rights.' },
    limits: 'Existing synthetic author packet replay; no new source, language, rights or learner approval.',
  };
  if (process.argv.includes('--write')) writeFileSync('artifacts/CONTENT-OPS-04/replay-audit.json', JSON.stringify(evidence, null, 2) + '\n');
  else process.stdout.write(JSON.stringify(evidence, null, 2) + '\n');
} finally { rmSync(dir, { recursive: true, force: true }); }
