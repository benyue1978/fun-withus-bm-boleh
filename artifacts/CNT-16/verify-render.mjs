import process from "node:process";
import console from "node:console";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {JSDOM} from "jsdom";
import {createServer} from "vite";
import {buildEvaluationManifest} from "../../scripts/evaluation-manifest.mjs";
import {canonicalChecksum} from "../../scripts/canonical-content.mjs";
import {projectLearnerPack} from "../../scripts/learner-projection.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const pack=read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
const authored=read("content/drafts/cnt-16-capstones.json").puzzleInstances;
for(const [day,puzzle] of authored.entries()){
 const old=pack.puzzleInstances[28+day],version=pack.contentVersions.find(v=>v.entityType==="puzzle"&&v.entityId===old.id);
 version.entityId=puzzle.id;version.checksum=canonicalChecksum(puzzle);
}
pack.puzzleInstances.splice(28,2,...authored);
const manifest=buildEvaluationManifest(pack);
pack.contentVersions.find(v=>v.entityType==="pack"&&v.entityId===pack.packId).checksum=manifest.contentRef.checksum;
const projection=projectLearnerPack(pack);
const server=await createServer({server:{middlewareMode:true},appType:"custom"});
let checked=0;
try{
 const {openAttemptContext}=await server.ssrLoadModule("/src/domain/puzzle-attempt.ts");
 const components=await Promise.all([
  server.ssrLoadModule("/src/components/SituationPuzzle.tsx"),
  server.ssrLoadModule("/src/components/WordFormMeaning.tsx"),
  server.ssrLoadModule("/src/components/SentenceOrderingPuzzle.tsx"),
  server.ssrLoadModule("/src/components/ContextExpressionPuzzle.tsx")
 ]);
 const names=["SituationPuzzle","WordFormMeaning","SentenceOrderingPuzzle","ContextExpressionPuzzle"];
 for(const puzzle of authored)for(const step of puzzle.steps){
  const context=openAttemptContext(manifest,projection,puzzle.id,step.id);
  if(!context)throw Error("Cannot bind "+step.id);
  const componentIndex=["situation-register.v1","word-form-meaning.v1","sentence-ordering.v1","context-expression-matching.v1"].indexOf(puzzle.templateRef.id);
  if(componentIndex<0)throw Error("Unknown template");
  const html=renderToStaticMarkup(createElement(components[componentIndex][names[componentIndex]],{
   context,projection,createSubmission:()=>({id:"test-attempt",submittedAtUtc:"2027-02-01T00:00:00Z"}),
   onCheckpoint:()=>{},onRecordAttempt:()=>{},onContinue:()=>{},onExit:()=>{}
  }));
  const doc=new JSDOM(html).window.document;
  const question=[...doc.querySelectorAll("h2[lang]")].find(h=>h.textContent===step.prompt);
  const scene=[...doc.querySelectorAll("div[lang]")].find(d=>d.textContent.includes(puzzle.prompt));
  if(question?.getAttribute("lang")!=="ms-MY"||scene?.getAttribute("lang")!=="ms-MY")throw Error("Locale "+step.id);
  checked++;
 }
 const result={result:"pass",renderedSteps:checked,locale:"ms-MY",
  draftSha256:createHash("sha256").update(readFileSync("content/drafts/cnt-16-capstones.json")).digest("hex"),
  scope:"Real component server rendering with synthetic binding; no assistive-technology or qualified language validation."};
 if(process.argv.includes("--write"))writeFileSync("artifacts/CNT-16/render-verification.json",JSON.stringify(result,null,2)+"\n");
 console.log("Rendered",checked,"Malay steps");
}finally{await server.close();}
