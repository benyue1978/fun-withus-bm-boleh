import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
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
// Overlay all working-tree changes before creating the synthetic authorization.
// A clean clone alone would silently test stale routing and build inputs.
const names = args => execFileSync('git', args, { encoding: 'utf8' }).split('\0').filter(Boolean);
const changed = new Set([...names(['diff', '--no-renames', '--name-only', '-z', 'HEAD']),
  ...names(['ls-files', '--others', '--exclude-standard', '-z'])]);
for (const file of changed) {
  const from = path.join(process.cwd(), file), to = path.join(root, file);
  if (!existsSync(from)) { rmSync(to, { force: true }); continue; }
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}
symlinkSync(path.join(process.cwd(), 'node_modules'), path.join(root, 'node_modules'), 'dir');
writeSyntheticPublicAuthorization(root);
const env = { ...process.env, BM_PACK_MODE: 'public-v1' };
// This local browser fixture does not represent a hosted preview deployment.
delete env.VERCEL; delete env.VERCEL_ENV; delete env.VERCEL_TARGET_ENV; delete env.VERCEL_PROJECT_ID;
const vite = path.join(root, 'node_modules/.bin/vite');
execFileSync(vite, ['build'], { cwd: root, env, stdio: 'pipe' });
server = spawn(vite, ['preview', '--host', '127.0.0.1', '--port', '4199', '--strictPort'], { cwd: root, env, stdio: 'inherit' });
server.on('exit', code => process.exit(code ?? 1));
