import { Buffer } from 'node:buffer';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, rm, access, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';
import process from 'node:process';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(resolve => globalThis.setTimeout(resolve, ms));
const children = new Set();
let directory;
let cleaning;
function start(command, args, env = process.env, stdio = 'ignore') {
  const child = spawn(command, args, { env, detached: true, stdio });
  children.add(child);
  child.on('error', error => { child.spawnError = error; children.delete(child); });
  child.once('exit', () => children.delete(child));
  return child;
}
function signalChild(child, signal) {
  if (!children.has(child) || !child.pid || child.exitCode !== null || child.signalCode !== null) return;
  try { process.kill(-child.pid, signal); } catch { /* Already exited. */ }
}
function execute(command, args, { env = process.env, timeout, maxBuffer }) {
  return new Promise((resolve, reject) => {
    const child = start(command, args, env, ['ignore', 'pipe', 'pipe']);
    const stdout = [], stderr = [];
    let size = 0;
    let failure;
    const fail = message => {
      failure ??= new Error(message);
      signalChild(child, 'SIGKILL');
    };
    const timer = globalThis.setTimeout(() => fail('Subprocess timed out'), timeout);
    for (const [stream, chunks] of [[child.stdout, stdout], [child.stderr, stderr]]) {
      stream.on('data', chunk => {
        size += chunk.length;
        if (size > maxBuffer) fail('Subprocess output exceeded limit');
        else chunks.push(chunk);
      });
    }
    child.once('error', error => { globalThis.clearTimeout(timer); reject(error); });
    child.once('close', code => {
      globalThis.clearTimeout(timer);
      if (failure) reject(failure);
      else if (code !== 0) reject(new Error(Buffer.concat(stderr).toString() || 'Subprocess failed'));
      else resolve({ stdout: Buffer.concat(stdout).toString() });
    });
  });
}
async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}
function cleanup() {
  cleaning ??= (async () => {
    for (const child of children) signalChild(child, 'SIGTERM');
    await sleep(500);
    for (const child of children) signalChild(child, 'SIGKILL');
    if (directory) await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  })();
  return cleaning;
}
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await cleanup();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  });
}
try {
  if (process.platform !== 'darwin') throw new Error('Native AX verification requires macOS');
  await access(chrome);
  const config = JSON.parse(await readFile('content/local-assembled-candidate.json', 'utf8'));
  if (config.manifest !== 'artifacts/LANG-FIX-04-BUILD/candidate/manifest.json')
    throw new Error('Unexpected candidate manifest');
  const manifestBytes = await readFile(config.manifest);
  if (sha256(manifestBytes) !== config.sha256) throw new Error('Candidate manifest hash mismatch');
  const candidate = JSON.parse(manifestBytes);
  if (candidate.packVersion !== '1.3.4' || !/^[a-f0-9]{64}$/.test(candidate.contentChecksum))
    throw new Error('Unexpected candidate version or checksum');
  // Bind the run to a clean tracked runtime revision. New untracked QA files
  // can be recorded before their commit.
  const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8' });
  const permitted = new Set(['?? scripts/qa-native-ax-05.mjs', '?? tools/accessibility/native-ax-05.swift']);
  if (status.split('\n').filter(Boolean).some(line => !permitted.has(line)))
    throw new Error('Native evidence requires a clean source checkout');
  const sourceRevision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const sourceTree = execFileSync('git', ['rev-parse', 'HEAD^{tree}'], { encoding: 'utf8' }).trim();
  const toolHashes = {
    runner: sha256(await readFile('scripts/qa-native-ax-05.mjs')),
    nativeHelper: sha256(await readFile('tools/accessibility/native-ax-05.swift')),
  };
  directory = await mkdtemp(path.join(tmpdir(), 'bm-native-ax-'));
  const env = { ...process.env, BUILD_ID: sourceRevision, BM_PACK_MODE: 'local-assembled', BM_BUILD_DIR: path.join(directory, 'dist') };
  const vite = path.resolve('node_modules/vite/bin/vite.js');
  await execute(process.execPath, [vite, 'build'], { env, timeout: 120000, maxBuffer: 8 * 1024 * 1024 });
  const offline = JSON.parse(await readFile(path.join(directory, 'dist/offline-manifest.json'), 'utf8'));
  if (offline.buildId !== sourceRevision.slice(0, 12) || offline.packVersion !== candidate.packVersion || offline.packId !== candidate.packId
    || offline.packFormat !== 'learner-projection'
    || !/^content\/learner\/projection-[a-f0-9]{64}\.json$/.test(offline.packPath))
    throw new Error('Built candidate binding mismatch');
  const projectionBytes = await readFile(path.join(directory, 'dist', offline.packPath));
  if (sha256(projectionBytes) !== path.basename(offline.packPath).slice(11, -5)
    || JSON.parse(projectionBytes).contentVersionRef.checksum !== candidate.contentChecksum)
    throw new Error('Built projection binding mismatch');
  const port = await freePort();
  const url = 'http://127.0.0.1:' + port;
  const preview = start(process.execPath, [vite, 'preview', '--bypass-lock', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], env);
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (preview.spawnError || preview.exitCode !== null) throw new Error('Preview failed to start');
    try { ready = (await globalThis.fetch(url + '/learn')).ok; } catch { /* Starting. */ }
    if (ready) break;
    await sleep(100);
  }
  if (!ready) throw new Error('Preview did not become ready');
  const browser = start(chrome, ['--user-data-dir=' + path.join(directory, 'profile'),
    '--force-renderer-accessibility', '--no-first-run', '--no-default-browser-check', '--new-window', url + '/learn']);
  if (!browser.pid) throw new Error('Chrome did not start');
  const { stdout } = await execute('/usr/bin/swift', ['tools/accessibility/native-ax-05.swift', String(browser.pid)],
    { timeout: 90000, maxBuffer: 1024 * 1024 });
  const evidence = JSON.parse(stdout.trim());
  globalThis.console.log(JSON.stringify({ tool: 'qa-native-ax', platform: 'macOS', browser: 'isolated headed Chrome',
    candidate: { manifestSha256: config.sha256, packVersion: candidate.packVersion, contentChecksum: candidate.contentChecksum },
    source: { revision: sourceRevision, tree: sourceTree, buildId: offline.buildId }, toolHashes, ...evidence }, null, 2));
} catch (error) {
  globalThis.console.error(error.stderr || error.message);
  process.exitCode = 1;
} finally {
  await cleanup();
}
