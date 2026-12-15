import { chromium } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
const browser=await chromium.launch({headless:true});
const base=process.env.ACC_BASE_URL || 'http://127.0.0.1:4198';
const records=[];
function inspect() {
 const rgba=s=>{const n=s.match(/[\d.]+/g)?.map(Number);return n ? [n[0],n[1],n[2],n[3]??1] : [0,0,0,0]};
 const blend=(a,b)=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3])).concat(1);
 const bg=e=>{const chain=[];for(let p=e;p;p=p.parentElement)chain.push(p);return chain.reverse().reduce((a,p)=>blend(rgba(getComputedStyle(p).backgroundColor),a),[255,255,255,1])};
 const lum=c=>{const v=c.slice(0,3).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const ratio=(a,b)=>{let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const visible=e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&Number(s.opacity)>0};
 const label=e=>(e.getAttribute('aria-label')||e.innerText||e.textContent||e.tagName).trim().replace(/\s+/g,' ').slice(0,100);
 const texts=[...document.querySelectorAll('.learner-app *')].filter(e=>visible(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>{
  const s=getComputedStyle(e),back=bg(e),fore=blend(rgba(s.color),back),size=parseFloat(s.fontSize),bold=Number(s.fontWeight)>=700;
  const large=size>=24||(bold&&size>=18.666666666666668);
  const exempt=!!e.closest(':disabled,[aria-disabled="true"]');
  const value=ratio(fore,back), threshold=large?3:4.5;
  return {text:label(e),color:s.color,background:back,ratio:value,threshold,exempt,pass:exempt||value>=threshold};
 });
 const controls=[...document.querySelectorAll('.learner-app button,.learner-app a,.learner-app input,.learner-app textarea')].filter(visible).map(e=>{
  const r=e.getBoundingClientRect(),s=getComputedStyle(e),back=bg(e),border=rgba(s.borderTopColor);
  const target=e.matches('input[type=radio],input[type=checkbox]') && e.closest('label') ? e.closest('label').getBoundingClientRect() : r;
  return {label:label(e),width:target.width,height:target.height,disabled:e.matches(':disabled'),border:s.borderTopColor,
   className:e.className,inline:e.matches('.spark-reading__highlight'),
   borderAgainstParent:ratio(blend(border,bg(e.parentElement)),bg(e.parentElement)),
   borderAgainstInside:ratio(blend(border,back),back),background:back,
   target44:target.width>=44&&target.height>=44,tag:e.tagName};
 });
 const indicators=[...document.querySelectorAll('.learner-app .choice-row,.learner-app .situation-puzzle__choice,.learner-app .situation-puzzle__primary,.learner-app .primary-action,.learner-app .stop-dot,.learner-app .current-nav,.learner-app .spark-reading__highlight,.learner-app button:focus-visible,.learner-app a:focus-visible,.learner-app input:focus-visible')].filter(visible).map(e=>{
  const s=getComputedStyle(e), outer=bg(e.parentElement), inner=bg(e), border=rgba(e.matches('.current-nav,.spark-reading__highlight')?s.borderBottomColor:s.borderTopColor), outline=rgba(s.outlineColor);
  return {label:label(e),className:e.className,selected:e.matches('.current-nav,.current-stop .stop-dot')||!!e.querySelector(':checked'),border:e.matches('.current-nav,.spark-reading__highlight')?s.borderBottomColor:s.borderTopColor,borderStyle:e.matches('.current-nav,.spark-reading__highlight')?s.borderBottomStyle:s.borderTopStyle,
   borderWidth:s.borderTopWidth,outer,inner,borderOuter:ratio(blend(border,outer),outer),borderInner:ratio(blend(border,inner),inner),
   outline:s.outlineColor,outlineStyle:s.outlineStyle,outlineOuter:ratio(blend(outline,outer),outer)};
 });
 return {texts,controls,indicators,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,
  liveRegions:[...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].filter(visible).map(e=>({role:e.getAttribute('role'),text:label(e)})),
  motion:[...document.querySelectorAll('.learner-app *')].filter(visible).map(e=>({animation:getComputedStyle(e).animationDuration,transition:getComputedStyle(e).transitionDuration})).filter(s=>s.animation!=='0s'||s.transition!=='0s'),
  focused:document.activeElement?.outerHTML.slice(0,180),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches};
}
for(const width of [320,390,768,1440]) {
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();
 const cdp=width===320 ? await context.newCDPSession(page) : null;
 await page.clock.setFixedTime(new Date('2027-02-01T00:00:00Z'));
 const capture=async state=>{
  await page.waitForTimeout(100);
  await page.evaluate(()=>document.fonts.ready);
  let ax;
  if(cdp){
   const tree=await cdp.send('Accessibility.getFullAXTree');
   ax=tree.nodes.filter(n=>!n.ignored&&['status','alert','heading','radio'].includes(n.role?.value))
    .map(n=>({role:n.role.value,name:n.name?.value||'',properties:(n.properties||[]).filter(p=>['live','atomic','focused','checked'].includes(p.name)).map(p=>[p.name,p.value?.value])}));
  }
  records.push({width,state,...await page.evaluate(inspect),ax});
  if(width===320||width===1440) await page.screenshot({path:'artifacts/ACC-01/captures/'+width+'-'+state+'.png',fullPage:true});
 };
 await page.goto(base+'/learn');
 await page.getByRole('button',{name:'Start today’s route'}).waitFor();
 await capture('today');
 await page.keyboard.press('Tab');
 const first=await page.evaluate(()=>document.activeElement?.outerHTML.slice(0,160));
 records.push({width,state:'first-tab',focused:first,...await page.evaluate(inspect)});
 await page.getByRole('button',{name:'Archive'}).click();
 await capture('archive');
 await page.goto(base+'/learn/puzzle');
 await page.getByRole('radio').first().waitFor();
 await capture('puzzle');
 await page.getByRole('radio',{name:/Synthetic distractor/}).focus();
 await capture('keyboard-focus');
 await page.keyboard.press('Space');
 await capture('keyboard-selected');
 await page.keyboard.press('Tab');
 await capture('keyboard-next');
 await page.getByRole('button',{name:'Show hint'}).click();
 await page.getByRole('button',{name:'Reveal a little more'}).waitFor();
 await capture('hint');
 await page.getByRole('button',{name:'Reveal a little more'}).click();
 await page.getByRole('button',{name:'Check answer'}).click();
 await page.getByRole('heading',{name:'Try again'}).waitFor();
 await capture('rejected');
 await page.getByRole('button',{name:'Retry'}).click();
 await page.getByRole('radio',{name:/Synthetic correct choice/}).check();
 await page.getByRole('button',{name:'Check answer'}).click();
 await page.getByRole('heading',{name:'That fits the situation'}).waitFor();
 await capture('accepted');
 await page.getByRole('button',{name:'Continue'}).click();
 for(let step=2;step<=5;step++){
  await page.getByRole('radio',{name:/Synthetic correct choice/}).check();
  await page.getByRole('button',{name:'Check answer'}).click();
  await page.getByRole('button',{name:'Continue'}).click();
 }
 await page.getByRole('heading',{name:'Synthetic Spark 1'}).waitFor();
 await capture('spark');
 await page.getByRole('button',{name:'Save to Pocket'}).click();
 await page.getByRole('button',{name:'Undo save'}).waitFor();
 await capture('spark-saved');
 await page.getByRole('button',{name:'Undo save'}).click();
 await page.getByRole('button',{name:'Finish edition'}).click();
 await page.clock.setFixedTime(new Date('2027-02-01T21:00:00Z'));
 await page.getByRole('button',{name:'Review due words'}).click();
 await page.getByRole('heading',{name:'A word in a new setting'}).waitFor();
 await capture('review-due');
 await context.setOffline(true);
 await page.getByRole('button',{name:'Defer today'}).click();
 await page.getByRole('heading',{name:'Review deferred'}).waitFor();
 await capture('review-deferred');
 await context.setOffline(false);
 await page.getByRole('button',{name:'Continue'}).click();
 await page.getByLabel('Your reply').fill('Synthetic alternative');
 await page.getByRole('button',{name:'Check answer'}).click();
 await page.getByRole('heading',{name:'Compare your reply'}).waitFor();
 await capture('review-compare');
 await page.getByRole('button',{name:'It fits'}).click();
 await page.getByRole('heading',{name:'Review feedback'}).waitFor();
 await capture('review-feedback');
 for(let remaining=3;remaining>0;remaining--){
  await page.getByRole('button',{name:'Continue'}).click();
  await page.getByRole('button',{name:'Defer today'}).click();
  await page.getByRole('heading',{name:'Review deferred'}).waitFor();
 }
 await page.goto(base+'/learn/review');
 await page.getByRole('heading',{name:'No reviews due'}).waitFor();
 await capture('review-empty');
 await context.close();
}
await browser.close();
mkdirSync('artifacts/ACC-01',{recursive:true});
writeFileSync('artifacts/ACC-01/observations.json',JSON.stringify(records,null,2)+'\n');
console.log('Recorded',records.length,'states');
