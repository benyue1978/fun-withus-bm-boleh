import test from 'node:test';
import assert from 'node:assert/strict';
import {start,transition as t} from './machine.js';
const step=(s,a,v='',memory=false)=>t(s,a,v,memory);

test('pre-release route cannot enter locked content',()=>{
  let s=start('pre-release');
  s=step(s,'route');assert.equal(s.screen,'route');
  for(const a of ['open','archive','catchup','check','review']) assert.equal(step(s,a).screen,'route');
  assert.equal(step(s,'today').screen,'pre');
});
test('first run wrong, retry, correct, Spark, save and finish',()=>{
  let s=step(start('first-run'),'open');
  assert.equal(step(s,'check').screen,'puzzle');
  s=step(s,'choose','b');s=step(s,'check');assert.equal(s.screen,'wrong');
  s=step(s,'retry');assert.equal(s.choice,null);
  s=step(s,'choose','a');s=step(s,'check');assert.equal(s.screen,'correct');
  s=step(s,'spark');assert.equal(s.saved,false);
  s=step(s,'save');assert.equal(s.screen,'saved');assert.equal(s.saved,true);
  assert.equal(step(s,'finish').screen,'complete');
});
test('two hints preserve selection and prevent check until choice',()=>{
  let s=step(start('first-run'),'open');
  s=step(s,'hint');assert.equal(s.hint,1);
  s=step(s,'hint');assert.equal(s.hint,2);
  assert.equal(step(s,'check').screen,'puzzle');
  s=step(s,'choose','a');s=step(s,'hint');assert.equal(s.choice,'a');
  s=step(s,'check');assert.equal(s.screen,'correct');assert.equal(s.hint,2);
});
test('five due becomes four and catch-up opens oldest edition',()=>{
  let s=start('returning');
  assert.equal(step(s,'open').screen,'edition-today');
  const route=step(s,'route'), archive=step(route,'archive');
  assert.equal(step(archive,'catchup').edition,8);
  s=step(s,'review');s=step(s,'choose','a');s=step(s,'check');s=step(s,'advance');
  assert.equal(s.screen,'review');assert.equal(s.count,4);assert.equal(s.position,2);
});
test('isolated due item ends empty',()=>{
  let s=start('single-due');
  s=step(s,'choose','a');s=step(s,'check');s=step(s,'advance');
  assert.equal(s.screen,'empty');assert.equal(s.count,0);
});
for(const memory of [false,true]) test('offline retry after reconnect, memory='+memory,()=>{
  let s=start('offline');s=step(s,'save','',memory);
  assert.equal(s.screen,'pending');assert.equal(s.pending,memory?'memory':'journal');
  assert.equal(s.saved,false);assert.equal(step(s,'retry').screen,'pending');
  s=step(s,'connect');s=step(s,'retry');assert.equal(s.screen,'saved');assert.equal(s.saved,true);
});
