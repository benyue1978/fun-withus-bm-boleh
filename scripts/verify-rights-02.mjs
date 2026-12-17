import { readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import process from 'node:process';
import console from 'node:console';
import { sourceInventory } from '../tools/source-rights/inventory.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const inventory = sourceInventory(read('artifacts/PACK-04/candidate/pack.json'),
  JSON.parse(read('artifacts/RIGHTS-02/observations.json')));
const bytes = JSON.stringify(inventory, null, 2) + '\n';
const output = new URL('../artifacts/RIGHTS-02/inventory.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(output, bytes);
else if (readFileSync(output, 'utf8') !== bytes) throw Error('RIGHTS-02 stale inventory');
console.log(JSON.stringify({ sources: inventory.entries.length, counts: inventory.counts, publicClearance: false }));
