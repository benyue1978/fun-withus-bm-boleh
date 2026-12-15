import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
import { execFileSync } from 'node:child_process';
const hash = b => createHash('sha256').update(b).digest('hex');
const read = p => readFileSync(p);
const write = (p,v) => writeFileSync(p, JSON.stringify(v,null,2)+'\n');
const rows = [
 ['pagi','morning','word','Selamat pagi.','Saya bekerja pada waktu pagi.','Morning greeting','Time of day'],
 ['terima-kasih','thank you','expression','Terima kasih atas bantuan itu.','Saya mengucapkan terima kasih.','After receiving help','Expressing thanks','terima kasih'],
 ['maaf','sorry; apology','word','Maaf, saya terlambat.','Saya minta maaf.','Arriving late','Apologizing'],
 ['sila','please (inviting someone to act)','word','Sila duduk di sini.','Sila tunggu sebentar.','Inviting someone to sit','Asking someone to wait'],
 ['tolong','help; please (requesting help)','word','Tolong buka pintu itu.','Saya perlukan tolong?','Requesting help at a door','Asking about help'],
 ['makan','eat','word','Saya makan nasi.','Kami makan di kedai itu.','Describing a meal','Naming a place to eat'],
 ['minum','drink','word','Saya minum air.','Dia minum selepas berjalan.','Choosing a drink','After a walk'],
 ['air','water','word','Saya mahu air.','Air itu sejuk.','Ordering water','Describing water'],
 ['nasi','cooked rice','word','Saya pesan nasi.','Nasi itu masih panas.','Ordering a meal','Describing food'],
 ['kedai','shop; store','word','Kedai itu sudah tutup.','Saya pergi ke kedai.','Checking a shop','Going shopping'],
 ['kiri','left','word','Belok ke kiri.','Kedai itu di sebelah kiri.','Giving a turn','Locating a shop'],
 ['kanan','right','word','Belok ke kanan.','Pintu itu di sebelah kanan.','Giving a turn','Locating a door'],
 ['depan','front; ahead','word','Tunggu di depan kedai.','Bas itu berhenti di depan hotel.','Meeting outside a shop','Locating a bus'],
 ['belakang','back; behind','word','Pintu di belakang rumah.','Dia duduk di belakang saya.','Locating a door','Describing seating'],
 ['dekat','near; close','word','Stesen itu dekat.','Kedai itu dekat dengan rumah saya.','Discussing distance','Locating a shop']
];
// Examples are original draft copy. They are not quotations or source-attested usage.
rows[4][4]='Tolong saya, boleh?';
const targets=[], linguisticRecords=[], evidenceLinks=[], sources=[], rightsRecords=[], allocations=[];
for (const [i,row] of rows.entries()) {
 const [slug,gloss,kind,a,b,ca,cb,query=slug]=row;
 const id='lex-bm-'+slug+'-001', edition='edition-0'+(Math.floor(i/5)+1), step=edition+'-step-'+(i%5+1);
 const source='source-prpm-'+slug, right='rights-prpm-'+slug, ev='evidence-'+slug;
 const url=slug==='air' ? 'https://prpm.dbp.gov.my/Cari1?d=73980&keyword=air+nya' : 'https://prpm.dbp.gov.my/Cari1?keyword='+encodeURIComponent(query).replaceAll('%20','+');
 sources.push({id:source,title:'PRPM dictionary search: '+query,creatorAttribution:'Dewan Bahasa dan Pustaka',publisher:'Dewan Bahasa dan Pustaka',canonicalUrl:url,accessDate:'2026-12-16',attributionText:'DBP/PRPM lexical reference for '+query+'; no dictionary text reproduced.',usageMode:'internal lexical reference; reuse permission unknown',rightsRecordIds:[right]});
 rightsRecords.push({id:right,subjectType:'sourceRecord',subjectId:source,licenseOrConsent:'Reuse permission not established',attribution:'Dewan Bahasa dan Pustaka, PRPM',permittedUses:[],status:'unknown'});
 evidenceLinks.push({id:ev,subjectType:'target',subjectId:id,sourceId:source,claim:'Lexical reference for '+query+' in the sense: '+gloss+'. Context and register require review.',locator:slug==='air' ? 'Kamus Dewan Edisi Keempat, air I, sense 1 (d=73980)' : 'PRPM search for '+query});
 targets.push({id,kind,forms:[query],glosses:[{locale:'en',text:gloss}],register:['unreviewed'],region:['unspecified'],introducedByStepId:step,evidenceLinkIds:[ev]});
 for (const [j,example,context] of [[1,a,ca],[2,b,cb]]) {
  const lid=id+'-ling-'+j, eid=ev+'-ling-'+j;
  linguisticRecords.push({id:lid,targetId:id,kind:'example',locale:'ms-MY',text:example,context,evidenceLinkIds:[eid]});
  evidenceLinks.push({id:eid,subjectType:'linguisticRecord',subjectId:lid,sourceId:source,claim:'Lexical sense reference only; example is original and conversational suitability is unverified.',locator:slug==='air' ? 'Kamus Dewan Edisi Keempat, air I, sense 1 (d=73980)' : 'PRPM search for '+query});
 }
 allocations.push({editionId:edition,targetId:id,firstStepId:step,linguisticRecordIds:[id+'-ling-1',id+'-ling-2'],evidenceLinkIds:[ev,ev+'-ling-1',ev+'-ling-2']});
}
const graph={targets,linguisticRecords,evidenceLinks,sources,rightsRecords};
write('content/drafts/cnt-01-target-graph.json',graph);
write('artifacts/CNT-01/allocation.json',allocations);
const schema=JSON.parse(read('content/schema/content.schema.v1.2.0.json'));
const ajv=new Ajv2020({strict:false,validateFormats:false});
ajv.addSchema(schema,'pack');
for(const [collection,def] of Object.entries({targets:'target',linguisticRecords:'linguisticRecord',evidenceLinks:'evidenceLink',sources:'source',rightsRecords:'rightsRecord'})) {
 const validate=ajv.compile({$ref:'pack#/$defs/'+def});
 for(const item of graph[collection]) if(!validate(item)) throw Error(collection+JSON.stringify(validate.errors));
}
const all=Object.values(graph).flat(), ids=new Set(all.map(x=>x.id));
if(ids.size!==all.length) throw Error('duplicate ID');
for(const a of allocations) {
 if(!ids.has(a.targetId)||a.linguisticRecordIds.length!==2||!a.evidenceLinkIds.every(x=>ids.has(x))) throw Error('bad allocation');
}
for(const e of evidenceLinks) if(!ids.has(e.subjectId)||!ids.has(e.sourceId)) throw Error('bad evidence');
for(const r of rightsRecords) if(!ids.has(r.subjectId)) throw Error('bad rights');
const pins=['content/schema/content.schema.v1.2.0.json','content/templates/puzzle-template-contracts.v1.0.0.json','skills/bm-boleh-content-author/SKILL.md','skills/bm-boleh-content-review/SKILL.md','skills/bm-boleh-content-operations/SKILL.md','content/drafts/cnt-01-target-graph.json','artifacts/CNT-01/allocation.json','artifacts/CNT-01/build.mjs'].map(path=>({path,sha256:hash(read(path)),revision: execFileSync('git',['log','-1','--format=%H','--',''+path],{encoding:'utf8'}).trim() || null}));
write('artifacts/CNT-01/author-manifest.json',{sourceIssue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/121',scope:'Editions 01–03 target graph only',actorId:'/root/eng04_finish',roleId:'content-author',runId:'not-exposed-by-runtime',schemaVersion:'1.2.0',status:'agent-review-pending',candidateStatus:'blocked',qualifiedMalayEditor:false,learnerValidation:false,rights:'unknown',blockers:['Source reuse permission unknown','Independent graph review pending','Language, register and regional suitability unverified','Full pack, puzzle and transfer evidence deferred to CNT-02/03'],pins,verification:'node artifacts/CNT-01/build.mjs',limitations:'Fragment schema and internal reference checks only. No learner projection or release authorized.'});
console.log('Validated target graph: '+targets.length+' targets, '+linguisticRecords.length+' records');
