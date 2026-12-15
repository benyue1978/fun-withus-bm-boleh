import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const output = new URL('./browser-2026-12-15/', import.meta.url);
await mkdir(output, { recursive: true });
const server = spawn('python3',['-m','http.server','18765','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const states = ['pre-release','pre-release-detail','hint-1','hint-2','complete','today','review','zone-due','day-30'];
const entries = [];
let browser;
try {
  let available = false;
  for (let i=0;i<50;i++) {
    try { if ((await fetch('http://127.0.0.1:18765/artifacts/DES-09/index.html')).ok) {available=true;break;} } catch {}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  if (!available) throw new Error('Study server did not start');
  browser = await chromium.launch();
  for (const width of [320,390,768,1440]) {
    for (const state of states) {
      const height = width < 768 ? 844 : 900;
      const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
      await page.goto(`http://127.0.0.1:18765/artifacts/DES-09/index.html?state=${state}`);
      await page.evaluate(()=>document.fonts.ready);
      const metrics = await page.evaluate(()=>{
        const box = document.documentElement;
        const selectors = ['h1','p','button','header','nav','section'];
        const out = [...document.querySelectorAll(selectors.join(','))].filter(el=>{
          const r=el.getBoundingClientRect();
          return r.left < -0.5 || r.right > innerWidth+0.5;
        }).map(el=>el.textContent.slice(0,50));
        return {scrollWidth:box.scrollWidth, out, pageHeight:box.scrollHeight,
          colors:[getComputedStyle(document.documentElement).color,getComputedStyle(document.documentElement).backgroundColor,
            getComputedStyle(document.querySelector('section')).backgroundColor,
            getComputedStyle(document.querySelector('.tag')).color,
            getComputedStyle(document.querySelector('button')).color,
            getComputedStyle(document.querySelector('button')).backgroundColor]};
      });
      if (metrics.scrollWidth > width || metrics.out.length) throw new Error(`Overflow ${state} ${width}: ${JSON.stringify(metrics)}`);
      if (state.startsWith('hint') && !await page.getByRole('button',{name:'Check answer'}).isDisabled()) throw new Error('Check must be disabled');
      if (state === 'today' || state === 'day-30') {
        if (!await page.getByRole('region',{name:'Route stops'}).isVisible()) throw new Error('Route stops missing');
        const action = state === 'today' ? 'Start today’s route' : 'Open edition 30';
        if (!await page.getByRole('button',{name:action}).isVisible()) throw new Error('Mission action missing');
        if (state === 'day-30' && !await page.getByRole('button',{name:'Catch up on edition 17'}).isVisible()) throw new Error('Catch-up missing');
      }
      if (state.startsWith('pre-release')) {
        if (!await page.getByRole('region',{name:'Route stops'}).isVisible()) throw new Error('Pre-release route missing');
        if (await page.getByRole('button',{name:/start|play|open edition/i}).count()) throw new Error('Pre-release play action');
      }
      if (state === 'review' || state === 'zone-due') {
        for (const name of ['A · Bungkus, ya.','B · Makan sini.','Defer today'])
          if (!await page.getByRole('button',{name,exact:true}).isVisible()) throw new Error('Review control missing: '+name);
        if (!await page.getByRole('button',{name:'Check answer'}).isDisabled()) throw new Error('Review check must be disabled');
        if (!await page.getByText(/Position 1 of/).isVisible() || !await page.getByText('WHY THIS IS DUE').isVisible()) throw new Error('Review context missing');
      }
      const name = `${state}-${width}.png`;
      const png = await page.screenshot({fullPage:true});
      await writeFile(new URL(name,output),png);
      entries.push({state,viewport:[width,height],capture:name,sha256:hash(png),metrics});
      await page.close();
    }
  }
  const accessibility = await browser.newPage({viewport:{width:320,height:844},reducedMotion:'reduce'});
  await accessibility.goto('http://127.0.0.1:18765/artifacts/DES-09/index.html?state=hint-1');
  await accessibility.keyboard.press('Tab');
  const keyboard = await accessibility.evaluate(()=>{
    const active=document.activeElement, style=getComputedStyle(active);
    return {tag:active.tagName,outline:style.outlineStyle,outlineWidth:style.outlineWidth,
      status:document.querySelector('[role=status]')?.textContent,
      reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
      horizontalOverflow:document.documentElement.scrollWidth>innerWidth};
  });
  if(keyboard.tag!=='BUTTON'||keyboard.outline==='none'||!keyboard.reducedMotion||keyboard.horizontalOverflow) throw new Error('Keyboard/reflow check failed');
  await accessibility.close();
  const sources = {};
  for (const name of ['index.html','study.css','study.js']) sources[name]=hash(await readFile(new URL(name,import.meta.url)));
  await writeFile(new URL('index.json',output),JSON.stringify({date:'2026-12-15',browser:'Chromium '+browser.version(),deviceScaleFactor:1,sources,keyboard,entries},null,2)+'\n');
} finally { if(browser) await browser.close(); server.kill(); }
