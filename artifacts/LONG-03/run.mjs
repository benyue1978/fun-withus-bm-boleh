import { chromium, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const pack = JSON.parse(readFileSync('artifacts/PACK-04/candidate/pack.json','utf8'));
"use strict";
async function selectResponse(page, step, response) {
    if (response.kind === "situation-register-choice" || response.kind === "word-form-meaning") {
        const id = response.kind === "situation-register-choice" ? response.optionId : response.meaningId;
        const input = page.locator(`input[value="${id}"]`);
        await expect(input).toBeEnabled();
        await input.focus();
        await page.keyboard.press("Space");
        await expect(input).toBeChecked();
    }
    else if (response.kind === "sentence-ordering") {
        const items = step.interaction.items;
        const labels = response.orderedItemIds.map(id => items.find(item => item.id === id).text);
        const spans = page.locator("ol li > span");
        await expect(spans).toHaveCount(labels.length);
        for (let target = 0; target < labels.length; target++) {
            let current = (await spans.allTextContents()).indexOf(labels[target]);
            if (current < target)
                throw Error("Invalid segment order");
            while (current > target) {
                const up = page.locator("ol li").nth(current).getByRole("button", { name: / up$/ });
                await expect(up).toBeEnabled();
                await up.click();
                current--;
                await expect(spans.nth(current)).toHaveText(labels[target]);
            }
        }
        await expect(spans).toHaveText(labels);
    }
    else {
        const left = step.interaction.leftItems;
        const choices = page.getByRole("combobox");
        for (let i = 0; i < left.length; i++) {
            await expect(choices.nth(i)).toBeEnabled();
            await choices.nth(i).selectOption("");
        }
        for (let i = 0; i < left.length; i++) {
            const pair = response.pairs.find(p => p.leftItemId === left[i].id);
            await choices.nth(i).selectOption(pair.rightItemId);
        }
    }
}
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const base='http://127.0.0.1:5197';
const started=Date.parse('2027-02-01T12:00:00Z');
try {
  await page.clock.setFixedTime(started);
  await page.goto(base+'/learn');
  await page.getByRole('button',{name:'Start lesson'}).click();
  for(let n=1;n<=60;n++){
    const id='l'+String(n).padStart(2,'0');
    await page.clock.setFixedTime(started+(n-1)*86400000);
    if(n===31){
      await page.reload();
      await expect(page.getByRole('button',{name:'Start lesson'})).toBeVisible();
      await context.setOffline(true);
      await page.reload();
      await expect(page.getByRole('button',{name:'Start lesson'})).toBeVisible();
      await context.setOffline(false);
      console.log(JSON.stringify({checkpoint:'day31 reload and offline reload'}));
    }
    if(n>1){
      await page.getByRole('button',{name:'Today',exact:true}).click();
      await page.getByRole('button',{name:'Start lesson'}).click();
    }
    const puzzle=pack.puzzleInstances.find(x=>x.editionId===id);
    for(const [i,step] of puzzle.steps.entries()){
      await expect(page.getByText('Step '+(i+1)+' of 8',{exact:true})).toBeVisible();
      await selectResponse(page,step,step.answerVariants.find(a=>a.decision==='accept').response);
      await page.getByRole('button',{name:'Check answer'}).click();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
    }
    const spark=pack.sparks.find(x=>x.editionId===id);
    await expect(page.getByRole('heading',{name:spark.title})).toBeVisible();
    await page.getByRole('button',{name:'Finish edition'}).click();
    console.log(JSON.stringify({lesson:id,day:n,steps:8,story:spark.title}));
  }
  await page.getByRole('button',{name:'Explore',exact:true}).click();
  await page.getByRole('button',{name:'Practice by topic'}).click();
  await expect(page.getByRole('heading',{name:'Practice by topic'})).toBeVisible();
  await page.getByRole('button',{name:/^Start challenge:/}).first().click();
  await page.getByLabel('Your reply').fill('Helo.');
  await page.getByRole('button',{name:'Check answer'}).click();
  await expect(page.getByRole('heading',{name:/Practice feedback|Compare your reply/})).toBeVisible();
  const compare=page.getByRole('button',{name:'Needs practice'});
  if(await compare.count()) await compare.click();
  await page.getByRole('button',{name:'Continue'}).click();
  console.log(JSON.stringify({checkpoint:'topic practice feedback and continue'}));
  await page.getByRole('button',{name:'Today',exact:true}).click();
  await page.clock.setFixedTime(started+89*86400000);
  await page.reload();
  await page.getByRole('button',{name:'Review due words'}).click();
  await expect(page.getByRole('heading',{name:'A word in a new setting'})).toBeVisible();
  await expect(page.getByText('Position 1 of 448 · 448 due')).toBeVisible();
  await expect(page.getByText('Due 2 Feb 2027 at 05:00 MYT')).toBeVisible();
  await page.getByLabel('Your reply').fill('Helo.');
  await page.getByRole('button',{name:'Check answer'}).click();
  const compareReview=page.getByRole('button',{name:'Needs practice'});
  if(await compareReview.count()) await compareReview.click();
  await expect(page.getByRole('heading',{name:'Review feedback'})).toBeVisible();
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  console.log(JSON.stringify({checkpoint:'day90 due review feedback'}));
  await page.getByRole('button',{name:'Progress',exact:true}).click();
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download progress JSON'}).click();
  const download=await downloadPromise;
  const file=await download.path();
  const bytes=readFileSync(file);
  const fresh=await browser.newContext();
  const restored=await fresh.newPage();
  await restored.clock.setFixedTime(started+89*86400000);
  await restored.goto(base+'/learn/progress');
  await restored.getByLabel('Choose a progress JSON file').setInputFiles({name:'progress.json',mimeType:'application/json',buffer:bytes});
  await restored.getByLabel('I reviewed this preview and want to add the listed progress.').check();
  await restored.getByRole('button',{name:'Apply import'}).click();
  await expect(restored.getByRole('status').filter({hasText:'Import complete'})).toBeVisible();
  await restored.reload();
  await expect(restored.getByRole('heading',{name:'Progress and transfer'})).toBeVisible();
  const secondDownload=restored.waitForEvent('download');
  await restored.getByRole('button',{name:'Download progress JSON'}).click();
  const restoredBytes=readFileSync(await (await secondDownload).path());
  expect(JSON.parse(restoredBytes).attempts.length).toBe(480);
  expect(JSON.parse(restoredBytes).reviewRecords.length).toBeGreaterThan(0);
  console.log(JSON.stringify({checkpoint:'export and fresh-context import, reload and re-export',attempts:JSON.parse(restoredBytes).attempts.length}));
  await fresh.close();
} catch(e){console.error(e);console.error((await page.locator('body').innerText()).slice(0,2500));process.exitCode=1}
finally {await browser.close()}
