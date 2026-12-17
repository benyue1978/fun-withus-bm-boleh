import { readFileSync } from 'node:fs';
import { validateRightsExceptions } from '../tools/source-rights/exceptions.mjs';

const result = validateRightsExceptions(
  readFileSync(new URL('../artifacts/PACK-04/candidate/pack.json', import.meta.url)),
  readFileSync(new URL('../artifacts/RIGHTS-01/exceptions.json', import.meta.url)),
);
console.log(JSON.stringify(result));
