import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const packet = new URL('./', import.meta.url);
const names = process.argv.slice(2);
const output = new URL('browser-2026-12-15/', packet);
await mkdir(output, { recursive: true });
const font = async path => (await readFile(new URL(path, root))).toString('base64');
const css = `@font-face{font-family:Karla;src:url(data:font/ttf;base64,${await font('public/fonts/karla/Karla[wght].ttf')});font-weight:200 800}
@font-face{font-family:'Barlow Condensed';src:url(data:font/ttf;base64,${await font('public/fonts/barlowcondensed/BarlowCondensed-Bold.ttf')});font-weight:700 900}
html,body{margin:0;padding:0;overflow:hidden}svg{display:block}`;
const browser = await chromium.launch();
const entries = [];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
try {
  for (const name of names) {
    const svg = await readFile(new URL(name + '.svg', packet), 'utf8');
    const width = Number(svg.match(/width="(\d+)"/)[1]);
    const height = Number(svg.match(/height="(\d+)"/)[1]);
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html lang="en"><head><style>${css}</style></head><body>${svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const outside = await page.evaluate(() => [...document.querySelectorAll('svg text')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight;
    }).map(el => el.textContent));
    if (outside.length) throw new Error('Text outside viewport: ' + outside.join(', '));
    const png = await page.screenshot();
    await writeFile(new URL(name + '.png', output), png);
    entries.push({source:name + '.svg', sourceSha256:hash(svg), capture:'browser-2026-12-15/' + name + '.png', captureSha256:hash(png), viewport:[width,height]});
    await page.close();
  }
  await writeFile(new URL('index.json', output), JSON.stringify({date:'2026-12-15',browser:'Chromium ' + browser.version(),deviceScaleFactor:1,entries},null,2) + '\n');
} finally { await browser.close(); }
