import { readFileSync, writeFileSync } from 'node:fs';
const dir='artifacts/ACC-01';
const records=JSON.parse(readFileSync(dir+'/observations.json','utf8'));
const rows=[];
const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
for(const r of records){
 const seen=new Set();
 const add=(kind,label,foreground,background,ratio,threshold,applicability)=>{
  const row=[r.width,r.state,kind,label,foreground,background,ratio,threshold,applicability];
  const key=JSON.stringify(row.slice(2)); if(!seen.has(key)){seen.add(key);rows.push(row);}
 };
 for(const t of r.texts) add('text',t.text,t.color,t.background.slice(0,3).join(','),t.ratio,t.threshold,t.exempt?'inactive':'applicable');
 for(const i of r.indicators){
  if(i.borderStyle!=='none'&&i.className) {
   add('indicator outside',i.className,i.border,i.outer.slice(0,3).join(','),i.borderOuter,3,'review applicability');
   add('indicator inside',i.className,i.border,i.inner.slice(0,3).join(','),i.borderInner,3,'review applicability');
  }
  if(i.outlineStyle!=='none') add('focus outline',i.className||i.label,i.outline,i.outer.slice(0,3).join(','),i.outlineOuter,3,'applicable');
 }
 for(const c of r.controls) {
  if(c.tag==='TEXTAREA'||(c.tag==='BUTTON'&&!c.inline&&!c.disabled)){
   add('control outside',c.label,c.border,'parent',c.borderAgainstParent,3,'review boundary necessity');
   add('control inside',c.label,c.border,c.background.slice(0,3).join(','),c.borderAgainstInside,3,'review boundary necessity');
  }
 }
}
writeFileSync(dir+'/contrast.csv',[['width','state','kind','label','foreground','background','ratio','threshold','applicability'],...rows].map(row=>row.map(quote).join(',')).join('\n')+'\n');
const failures=records.flatMap(r=>r.texts.filter(t=>!t.pass).map(t=>({width:r.width,state:r.state,text:t.text,ratio:t.ratio})));
const overflow=records.filter(r=>r.scrollWidth>r.viewport).map(r=>({width:r.width,state:r.state,scrollWidth:r.scrollWidth,viewport:r.viewport}));
console.log(JSON.stringify({states:records.length,textFailures:failures,overflow},null,2));
