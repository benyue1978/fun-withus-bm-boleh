import { chromium } from '@playwright/test';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const temp=mkdtempSync(join(tmpdir(),'acc01-zoom-'));
const extension=join(temp,'extension');
const {mkdirSync}=await import('node:fs');
mkdirSync(extension);
writeFileSync(join(extension,'manifest.json'),JSON.stringify({manifest_version:3,name:'ACC-01 zoom probe',version:'1.0',permissions:['tabs'],background:{service_worker:'worker.js'}}));
writeFileSync(join(extension,'worker.js'),'chrome.runtime.onInstalled.addListener(() => {});');
let context;
try {
 context=await chromium.launchPersistentContext(join(temp,'profile'),{
  channel:'chromium',headless:true,viewport:null,
  args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`,'--window-size=640,900']
 });
 const worker=context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
 const page=await context.newPage();
 await page.clock.setFixedTime(new Date('2027-02-01T00:00:00Z'));
 const base=process.env.ACC_BASE_URL || 'http://127.0.0.1:4198';
 await page.goto(base+'/learn');
 const zoom=await worker.evaluate(async base=>{
  const tab=(await chrome.tabs.query({})).find(t=>t.url?.startsWith(base));
  if(!tab?.id) throw Error('Audit tab not found');
  await chrome.tabs.setZoom(tab.id,2);
  return chrome.tabs.getZoom(tab.id);
 },base);
 await page.waitForFunction(()=>devicePixelRatio>=2&&innerWidth<=320);
 const records=[];
 const capture=async state=>{
  await page.evaluate(()=>document.fonts.ready);
  records.push({state,zoom,...await page.evaluate(()=>({innerWidth,outerWidth,devicePixelRatio,scrollWidth:document.documentElement.scrollWidth,smallLayout:matchMedia('(max-width:480px)').matches}))});
  await page.screenshot({path:'artifacts/ACC-01/captures/zoom-200-'+state+'.png',fullPage:true});
 };
 await page.getByRole('button',{name:'Start today’s route'}).waitFor();
 await capture('today');
 await page.getByRole('button',{name:'Start today’s route'}).click();
 await page.getByRole('radio',{name:/Synthetic distractor/}).check();
 await page.getByRole('button',{name:'Check answer'}).click();
 await page.getByRole('heading',{name:'Try again'}).waitFor();
 await capture('feedback');
 writeFileSync('artifacts/ACC-01/zoom-observations.json',JSON.stringify(records,null,2)+'\n');
 if(records.some(r=>r.scrollWidth>r.innerWidth)) throw Error('Horizontal overflow at 200% browser zoom');
 console.log('Recorded 200% browser zoom',records);
} finally {
 if(context) await context.close();
 rmSync(temp,{recursive:true,force:true});
}
