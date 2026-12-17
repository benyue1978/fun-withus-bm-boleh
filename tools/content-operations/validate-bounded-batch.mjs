import process from 'node:process';
import { console } from 'node:console';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { validateBoundedBatch } from './bounded-batch-v1.mjs';

const root = realpathSync(process.cwd());
function read(relative) {
  if (typeof relative !== 'string' || path.isAbsolute(relative) || relative.split(/[\\/]/).includes('..'))
    throw new Error('Unsafe path');
  const full = realpathSync(path.join(root, relative));
  if (!full.startsWith(root + path.sep)) throw new Error('Unsafe path');
  return readFileSync(full);
}
try {
  const batch = JSON.parse(read(process.argv[2]));
  const result = validateBoundedBatch(batch, read);
  console.log(JSON.stringify(result, null, 2));
  if (result.status !== 'valid-internal-batch') process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
