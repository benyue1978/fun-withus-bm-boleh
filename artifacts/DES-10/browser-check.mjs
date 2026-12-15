import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const server=spawn('python3',['-m','http.server','18766','--bind','127.0.0.1'],{stdio:'ignore'});
const out=new URL('./browser-2026-12-15/',import.meta.url);
await mkdir(out,{recursive:true});
let browser;
try {
  let ready=false;
  for(let i=0;i<50;i++) {
    try {if((await fetch('http://127.0.0.1:18766/artifacts/DES-10/index.html')).ok){ready=true;break}}catch{}
    await new Promise(r=>setTimeout(r,100));
  }
  if(!ready) throw new Error('Server unavailable');
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto('http://127.0.0.1:18766/artifacts/DES-10/index.html');
  await page.evaluate(()=>document.fonts.ready);
  const entries=[];
  const capture=async name=>{
    const png=await page.screenshot({fullPage:true});
    await writeFile(new URL(name+'.png',out),png);
    entries.push({name,sha256:createHash('sha256').update(png).digest('hex')});
  };
  const click=async name=>page.getByRole('button',{name,exact:true}).click();
  const heading=async name=>assert(await page.getByRole('heading',{name,exact:true}).isVisible(),name);
  await heading('The route opens 1 Feb 2027');await capture('pre-release');
  await click('View route');await heading('Route');
  assert.equal(await page.getByRole('button',{name:/start|open edition/i}).count(),0);
  await click('Released first run');await click('Start today’s route');await click('Show hint');await capture('hint');
  assert(await page.getByRole('button',{name:'Check answer'}).isDisabled());
  await click('B · Makan sini.');await click('Check answer');await heading('Try again');
  await click('Retry');await click('A · Bungkus, ya.');await click('Check answer');
  await click('Open Spark');await click('Save to Pocket');await click('Finish edition');await heading('Edition complete');
  await click('Returning / catch-up');await capture('returning');await click('View route');
  await click('Archive');await click('Continue edition 08');await heading('Kopitiam counter');
  await click('Returning / catch-up');await click('Start review');await capture('five-due');
  await click('A · Bungkus, ya.');await click('Check answer');await click('Continue');
  assert(await page.getByText('Position 2 · 4 due',{exact:true}).isVisible());
  await click('Single due item');await capture('single-due');await click('A · Bungkus, ya.');
  await click('Check answer');await click('Continue');await heading('No reviews due');
  await click('Offline / pending save');await click('Save to Pocket');await capture('pending-journal');
  assert(await page.getByRole('button',{name:'Retry save'}).isDisabled());
  await click('Reconnect');await click('Retry save');await heading('Saved to Pocket');
  await page.getByLabel('Simulate journal unavailable').check();
  await click('Offline / pending save');await click('Save to Pocket');await capture('pending-memory');
  assert(await page.getByText(/Closing this page may lose/).isVisible());
  await click('Reconnect');await click('Retry save');await heading('Saved to Pocket');
  await writeFile(new URL('index.json',out),JSON.stringify({date:'2026-12-15',browser:'Chromium '+browser.version(),viewport:[390,844],entries},null,2)+'\n');
} finally {if(browser)await browser.close();server.kill()}
