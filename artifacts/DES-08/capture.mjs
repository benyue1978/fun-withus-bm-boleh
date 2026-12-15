import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../../', import.meta.url);
const packet = new URL('./', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('manifest.json', packet), 'utf8'));
const output = new URL('browser-2026-12-15/', packet);
await mkdir(output, { recursive: true });
const font = async path => (await readFile(new URL(path, root))).toString('base64');
const css = `@font-face{font-family:Karla;src:url(data:font/ttf;base64,${await font('public/fonts/karla/Karla[wght].ttf')});font-weight:200 800}
@font-face{font-family:'Barlow Condensed';src:url(data:font/ttf;base64,${await font('public/fonts/barlowcondensed/BarlowCondensed-Bold.ttf')});font-weight:700}
html,body{margin:0;padding:0;overflow:hidden}svg{display:block}`;
const browser = await chromium.launch();
const entries = [];
try {
  for (const frame of manifest.frames) {
    const name = frame.node.replace(':', '-');
    const svg = await readFile(new URL(`2026-12-15/${name}.svg`, packet), 'utf8');
    const page = await browser.newPage({ viewport: { width: frame.size[0], height: frame.size[1] }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html lang="en"><head><style>${css}</style></head><body>${svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot();
    await writeFile(new URL(`${name}.png`, output), png);
    const hash = bytes => createHash('sha256').update(bytes).digest('hex');
    entries.push({ state: frame.title, source: `2026-12-15/${name}.svg`, sourceSha256: hash(svg), capture: `browser-2026-12-15/${name}.png`, captureSha256: hash(png), viewport: frame.size });
    await page.close();
  }
  await writeFile(new URL('index.json', output), JSON.stringify({ date: '2026-12-15', browser: `Chromium ${browser.version()}`, deviceScaleFactor: 1, entries }, null, 2) + '\n');
} finally { await browser.close(); }
