import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
const read = p => readFileSync(p);
const json = p => JSON.parse(read(p));
const hash = x => createHash('sha256').update(x).digest('hex');
const write = (p,x) => writeFileSync(p, JSON.stringify(x,null,2)+'\n');
const graph = json('content/drafts/cnt-01-target-graph.json');
const allocation = json('artifacts/CNT-01/allocation.json');
const drafts = json('artifacts/CNT-02/sparks.json');
const lexical = [
 ['L476788',2347547496,'morning'], ['L1149432',2296730137,'thank you'],
 ['L664911',2452883959,'apology'], ['L1413123',2347448460,'please'], ['L691973',2448092869,'to help'],
 ['L692',2484136176,'to eat'], ['L121404',2354652359,'to drink'], ['L1037',2383969204,'water'],
 ['L785',2306022654,'cooked rice'], ['L311430',2467983229,'shop'], ['L643280',2456275582,'left'],
 ['L643277',2299269955,'right'], null, ['L483783',2297078580,'behind'], ['L474862',2424397552,'near']
];
const sources=[], rightsRecords=[], evidenceLinks=[], sparks=[], highlightRefs=[], editorialReviews=[];
const cc0='Wikidata structured Lexeme data, CC0 1.0';
for (const [i,entry] of lexical.entries()) {
 if (!entry) continue;
 const [lex,revision,meaning]=entry, id='source-wd-'+lex.toLowerCase(), rid='rights-wd-'+lex.toLowerCase();
 sources.push({id,title:'Wikidata Lexeme '+lex,creatorAttribution:'Wikidata contributors',publisher:'Wikimedia Foundation',
  canonicalUrl:'https://www.wikidata.org/w/index.php?title=Lexeme:'+lex+'&oldid='+revision,accessDate:'2026-12-16',
  attributionText:'Wikidata contributors, '+lex+'-S1, revision '+revision,
  usageMode:'CC0 structured lexeme sense only',rightsRecordIds:[rid]});
 rightsRecords.push({id:rid,subjectType:'sourceRecord',subjectId:id,licenseOrConsent:cc0,
  attribution:'Wikidata contributors; https://www.wikidata.org/wiki/Wikidata:Licensing',permittedUses:['structured lexical facts'],status:'eligible'});
}
const corpus='source-talpco';
const rev='eb4746249830e2c0a8b192a464a74616da3e0453';
sources.push({id:corpus,title:'TUFS Asian Language Parallel Corpus (TALPCo)',
 creatorAttribution:'Nomoto, Okano, Moeljadi and Sawada',publisher:'TUFS',
 canonicalUrl:'https://github.com/matbahasa/TALPCo/blob/'+rev+'/zsm/data_zsm.txt',accessDate:'2026-12-16',
 attributionText:'Nomoto, Okano, Moeljadi & Sawada (2018), TUFS Asian Language Parallel Corpus, CC BY 4.0. Original scene; no corpus sentence copied.',
 usageMode:'CC BY 4.0; aligned sentences 1720, 1818, 1249 in eng/data_eng.txt; original narratives',rightsRecordIds:['rights-talpco']});
rightsRecords.push({id:'rights-talpco',subjectType:'sourceRecord',subjectId:corpus,
 licenseOrConsent:'CC BY 4.0 https://creativecommons.org/licenses/by/4.0/',attribution:'Nomoto, Okano, Moeljadi & Sawada (2018), TALPCo',
 permittedUses:['attributed reference and adaptation'],status:'eligible'});
for (const [day,draft] of drafts.entries()) {
 const edition='edition-0'+(day+1), id='spark-0'+(day+1), body=draft.body.normalize('NFC');
 const bodyChecksum=hash(body), chars=[...body], refs=[], evs=[];
 for (let j=0;j<5;j++) {
  const index=day*5+j, target=allocation[index].targetId, form=graph.targets.find(t=>t.id===target).forms[0];
  const pattern=new RegExp('(?<![\\p{L}\\p{M}])'+form+'(?![\\p{L}\\p{M}])','iu');
  const match=pattern.exec(body); if(!match) throw Error('Missing '+form);
  const start=[...body.slice(0,match.index)].length, end=start+[...match[0]].length;
  const hid=id+'-highlight-'+(j+1), eid=id+'-evidence-'+(j+1);
  highlightRefs.push({id:hid,sparkId:id,targetId:target,locale:'ms-MY',startOffset:start,endOffset:end,bodyChecksum});
  refs.push(hid); evs.push(eid);
  const entry=lexical[index];
  evidenceLinks.push({id:eid,subjectType:'spark',subjectId:id,sourceId:entry ? 'source-wd-'+entry[0].toLowerCase() : corpus,
   claim:entry ? 'Highlighted form '+form+' has lexical sense '+entry[2]+'. Scene and usage are original and unreviewed.'
    : 'Di depan occurs in a spatial context in the aligned Malay and English sentence 1249. Original scene; no sentence copied.',
   locator:entry ? entry[0]+'-S1, revision '+entry[1] : 'TALPCo '+rev+' zsm/data_zsm.txt and eng/data_eng.txt, sentence 1249'});
 }
 const sceneIds=['1720','1818','1249'];
 const sceneClaims=['The corpus records a polite request to wait; the reading-room scene is original.',
  'The corpus aligns an expression of wanting to drink water; the lunch scene is original.',
  'The corpus uses di depan spatially; the station scene is original.'];
 const sceneId=id+'-scene-evidence';
 evidenceLinks.push({id:sceneId,subjectType:'spark',subjectId:id,sourceId:corpus,claim:sceneClaims[day],
  locator:'TALPCo '+rev+' zsm/data_zsm.txt and eng/data_eng.txt sentence '+sceneIds[day]});
 evs.push(sceneId);
 sparks.push({id,editionId:edition,title:draft.title,body,highlightRefIds:refs,evidenceLinkIds:evs,editorialReviewIds:[id+'-review']});
 editorialReviews.push({id:id+'-review',subjectType:'spark',subjectId:id,locale:'ms-MY',reviewerQualification:'not-assessed',
  decision:'not-reviewed',date:null,notes:'Original agent draft; language and context review pending.'});
}
const output={sparks,highlightRefs,evidenceLinks,sources,rightsRecords,editorialReviews};
const schema=json('content/schema/content.schema.v1.2.0.json'), ajv=new Ajv2020({strict:false,validateFormats:false});
ajv.addSchema(schema,'pack');
for(const [key,def] of Object.entries({sparks:'spark',highlightRefs:'highlightRef',evidenceLinks:'evidenceLink',sources:'source',rightsRecords:'rightsRecord',editorialReviews:'editorialReview'})) {
 const validate=ajv.compile({$ref:'pack#/$defs/'+def});
 for(const item of output[key]) if(!validate(item)) throw Error(key+JSON.stringify(validate.errors));
}
const words=body=>[...body.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‐‑‒–—-][\p{L}\p{M}\p{N}]+)*/gu)].length;
for(const spark of sparks) if(words(spark.body)<180||words(spark.body)>250) throw Error('Word count '+spark.id+' '+words(spark.body));
const ids = new Set([...graph.targets,...sources,...rightsRecords,...sparks,...highlightRefs,...evidenceLinks,...editorialReviews].map(x=>x.id));
for (const e of evidenceLinks) if (!ids.has(e.subjectId) || !ids.has(e.sourceId)) throw Error('Unresolved evidence '+e.id);
for (const r of rightsRecords) if (!ids.has(r.subjectId)) throw Error('Unresolved rights '+r.id);
for (const h of highlightRefs) {
 const spark=sparks.find(s=>s.id===h.sparkId), target=graph.targets.find(t=>t.id===h.targetId);
 if (!spark || !target || hash(spark.body)!==h.bodyChecksum || !spark.highlightRefIds.includes(h.id)
   || [...spark.body].slice(h.startOffset,h.endOffset).join('').toLowerCase()!==target.forms[0].toLowerCase())
  throw Error('Invalid highlight '+h.id);
}
write('content/drafts/cnt-02-sparks.json',output);
const paths=['content/drafts/cnt-01-target-graph.json','artifacts/CNT-01/allocation.json','content/schema/content.schema.v1.2.0.json',
 'content/templates/puzzle-template-contracts.v1.0.0.json','skills/bm-boleh-content-author/SKILL.md',
 'skills/bm-boleh-content-review/SKILL.md','skills/bm-boleh-content-operations/SKILL.md'];
const pins=paths.map(path=>({path,sha256:hash(read(path)),revision:'b8ed880ae24581c0324f94ffbbf796337896f6e7'}));
write('artifacts/CNT-02/author-manifest.json',{issue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/129',
 actorId:'/root/eng04_finish',roleId:'content-author',runId:'not-exposed-by-runtime',
 status:'agent-review-pending',candidateStatus:'blocked',qualifiedMalayEditor:false,learnerValidation:false,
 output:{path:'content/drafts/cnt-02-sparks.json',sha256:hash(read('content/drafts/cnt-02-sparks.json'))},
 pins,wordCounts:sparks.map(s=>({id:s.id,count:words(s.body)})),
 blockers:['Independent review pending','Malay naturalness and register unverified','Historical CNT-01 PRPM rights unknown','Full pack and puzzle/transfer incomplete'],
 verification:'node artifacts/CNT-02/build.mjs',limits:'Fragment validation only. CC0 lexical senses and attributed CC BY corpus reference do not establish naturalness or qualified approval.'});
console.log(sparks.map(s=>[s.id,words(s.body)]));
