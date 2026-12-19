import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const output = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.CAPTURE_BASE_URL ?? 'http://127.0.0.1:4299';
const pack = JSON.parse(readFileSync('artifacts/PACK-04/candidate/pack.json'));
const steps = pack.puzzleInstances.find(p => p.id === 'l38-puzzle').steps;
const browser = await chromium.launch();
try {
  for (const width of [320, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(base + '/learn');
    await page.getByRole('button', { name: 'Archive', exact: true }).click();
    const action = page.getByRole('button', { name: 'Open Lesson 38', includeHidden: true });
    const group = page.locator('details.archive-group').filter({ has: action });
    if (await group.count() && !await group.evaluate(e => e.open)) await group.locator('summary').click();
    await action.click();
    const capture = async name => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: path.join(output, name + '-' + width + '.png'),
        fullPage: true, animations: 'disabled' });
    };
    for (let i = 0; i < 7; i++) {
      await page.getByText('Step ' + (i + 1) + ' of 8', { exact: true }).waitFor();
      if (i === 0) {
        await page.getByRole('button', { name: 'Show hint' }).click();
        await page.getByText(/Perhatikan huruf pertama ungkapan sasaran/).waitFor();
        await page.getByRole('button', { name: 'Show hint' }).click();
        await page.getByText(/Ungkapan sasaran mempunyai/).waitFor();
        await capture('ordering-hints');
      }
      if (i === 6) {
        await page.locator('ol li > span').filter({ hasText: 'syif ini?' }).waitFor();
        await capture('duration-question');
        break;
      }
      const step = steps[i];
      const ids = step.answerVariants.find(v => v.decision === 'accept').response.orderedItemIds;
      const labels = ids.map(id => step.interaction.items.find(item => item.id === id).text);
      const spans = page.locator('ol li > span');
      for (let n = 0; n < labels.length; n++) {
        let current = (await spans.allTextContents()).indexOf(labels[n]);
        if (current < n) throw Error('Invalid segment order');
        while (current > n) {
          await page.locator('ol li').nth(current).getByRole('button', { name: /up/ }).click();
          current--;
          await page.waitForFunction(({ index, label }) =>
            document.querySelectorAll('ol li > span')[index]?.textContent === label,
          { index: current, label: labels[n] });
        }
      }
      await page.getByRole('button', { name: 'Check answer' }).click();
      await page.getByRole('heading', { name: 'That fits the sentence' }).waitFor();
      await page.getByRole('button', { name: 'Continue', exact: true }).click();
    }
    await page.goto(base + '/learn');
    await page.getByRole('link', { name: 'Source credits' }).click();
    await page.getByRole('heading', { name: 'Source credits' }).waitFor();
    await page.getByRole('searchbox', { name: 'Search sources' }).fill('TUFS Asian Language Parallel Corpus');
    await page.locator('.source-credits > ul > li').first().waitFor();
    await capture('source-credits');
    await context.close();
  }
} finally {
  await browser.close();
}
