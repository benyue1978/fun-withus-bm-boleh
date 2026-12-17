import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeSyntheticPublicAuthorization } from './synthetic-public-authorization.mjs';

const root = mkdtempSync(path.join(os.tmpdir(), 'fix05-browser-'));
let server;
const cleanup = () => {
  server?.kill();
  rmSync(root, { recursive: true, force: true });
};
process.on('exit', cleanup);
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => { cleanup(); process.exit(0); });
execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), root]);
for (const file of ['scripts/public-release.mjs', 'scripts/word-challenge-descriptors.mjs',
  'src/learner/RootAffixChallenge.tsx', 'src/learner/ReduplicationChallenge.tsx']) {
  copyFileSync(path.join(process.cwd(), file), path.join(root, file));
}
symlinkSync(path.join(process.cwd(), 'node_modules'), path.join(root, 'node_modules'), 'dir');
writeSyntheticPublicAuthorization(root);
const env = { ...process.env, BM_PACK_MODE: 'public-v1', VERCEL_ENV: 'preview' };
const vite = path.join(root, 'node_modules/.bin/vite');
execFileSync(vite, ['build'], { cwd: root, env, stdio: 'pipe' });
server = spawn(vite, ['preview', '--host', '127.0.0.1', '--port', '4199', '--strictPort'], { cwd: root, env, stdio: 'inherit' });
server.on('exit', code => process.exit(code ?? 1));
