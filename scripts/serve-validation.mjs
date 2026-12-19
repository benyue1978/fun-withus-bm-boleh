import process from 'node:process';
import { URL } from 'node:url';
import console from 'node:console';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readExternalPlan } from './validation-plan.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let port = 4173, plan;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i += 2) {
  const value = args[i + 1];
  if (!value || !['--port', '--plan'].includes(args[i]) || args.indexOf(args[i]) !== i)
    throw new Error('Usage: node scripts/serve-validation.mjs [--port 4173] [--plan /absolute/external/approved-plan.json]');
  if (args[i] === '--port') {
    if (!/^\d+$/.test(value) || Number(value) < 1024 || Number(value) > 65535) throw new Error('Invalid port');
    port = Number(value);
  } else plan = value;
}
if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV)
  throw new Error('Hosted validation is prohibited');
const candidate = JSON.parse(readFileSync(path.join(root, 'content/local-assembled-candidate.json'), 'utf8'));
const studyPlan = plan ? readExternalPlan(plan, root, candidate.sha256) : null;
const temp = mkdtempSync(path.join(tmpdir(), 'bm-validation-'));
const out = path.join(temp, 'dist');
let child, server, stopping = false;
function cleanup() {
  if (stopping) return;
  stopping = true;
  child?.kill('SIGTERM');
  server?.close();
  rmSync(temp, { recursive: true, force: true });
}
process.on('exit', cleanup);
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  if (child && child.exitCode === null) {
    const building = child;
    building.once('exit', () => { cleanup(); process.exit(0); });
    building.kill('SIGTERM');
  } else { cleanup(); process.exit(0); }
});
const env = { ...process.env, BM_LOCAL_VALIDATION: '1', BM_VALIDATION_OUT: out,
  BM_PACK_MODE: 'local-assembled', BM_BUILD_DIR: out, VITE_BASE_PATH: '/' };
delete env.BM_VALIDATION_PLAN;
delete env.BM_VALIDATION_SNAPSHOT;
if (studyPlan) env.BM_VALIDATION_SNAPSHOT = JSON.stringify(studyPlan);
child = spawn(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--config', 'vite.validation.config.mts'],
  { cwd: root, env, stdio: 'inherit' });
child.on('error', error => { console.error(error.message); cleanup(); process.exitCode = 1; });
child.on('exit', code => {
  child = undefined;
  if (stopping) return;
  if (code !== 0) { cleanup(); process.exitCode = 1; return; }
  const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  server = createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method) || !['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) {
      res.writeHead(403).end(); return;
    }
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      const relative = pathname === '/' || /^\/learn(?:\/[a-z-]+)?\/?$/.test(pathname) || pathname === '/study'
        ? 'index.html' : pathname.slice(1);
      const file = path.resolve(out, relative);
      if (!file.startsWith(out + path.sep) || !statSync(file).isFile()) throw new Error('Not found');
      const bytes = readFileSync(file);
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream',
        'Content-Length': bytes.length, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch { res.writeHead(404).end(); }
  });
  server.on('error', error => { console.error(error.message); cleanup(); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log('Local validation (' + (plan ? 'operator-supplied study plan' : 'uninstrumented usability') + ') http://127.0.0.1:' + port + (plan ? '/study' : '/learn')));
});
