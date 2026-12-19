import { readFileSync, writeFileSync } from 'node:fs';
import { assemblePublicCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';
import { planReadingGlosses } from './reading-glosses.mjs';
const read = p => readFileSync(p);
const candidate = assemblePublicCandidate(JSON.parse(read('artifacts/PACK-04/candidate-manifest.json')).entries, read);
const manifest = planReadingGlosses(candidate.pack, candidate.learnerProjection, candidate.checksum);
writeFileSync('artifacts/FB-02/coverage.json', JSON.stringify(manifest, null, 2) + '\n');
