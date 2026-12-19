const { chromium } = require('@playwright/test');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 850 } }); const p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); await p.clock.install({ time: new Date('2026-12-19T12:00:00Z') }); await p.goto('http://127.0.0.1:5176/learn'); const btn = n => p.getByRole('button', { name: n, exact: true }); const click = async (n) => { await btn(n).click(); await new Promise(r => setTimeout(r, 350)); }; const show = async (n) => console.log(n, (await p.locator('body').innerText()).split('\n').filter(x => x.length < 180).slice(0, 25).join(' | ')); await click('Start lesson'); let attempts = 0; for (let i = 0; i < 60; i++) {
    await p.waitForTimeout(100);
    if (await btn('Check answer').count()) {
        let r = p.locator('input[type=radio]:visible');
        if (!await r.count())
            break;
        await r.nth(attempts % await r.count()).check();
        await click('Check answer');
    }
    else if (await btn('Retry').count()) {
        attempts++;
        await click('Retry');
    }
    else if (await btn('Continue').count()) {
        attempts = 0;
        await click('Continue');
    }
    else if (await btn('Finish edition').count())
        break;
} await show('spark'); await click('Jumpa lagi'); await click('Save to Pocket'); await click('Finish edition'); await click('Pocket'); await show('pocket'); await click('Explore'); await p.getByRole('searchbox').fill('jumpa'); await show('search'); await p.getByRole('button', { name: /Read story:/ }).first().click(); await show('story'); await click('Archive'); await show('archive'); await p.reload(); await new Promise(r => setTimeout(r, 700)); await show('reload'); await p.clock.fastForward(259200000); await click('Today'); await show('after 3d'); await click('Review due words'); await show('review'); console.log('review controls', await p.locator('input,select,textarea').evaluateAll(es => es.map(e => e.outerHTML))); for (let i = 0; i < 60; i++) {
    if (await btn('Check answer').count()) {
        let r = p.locator('textarea:visible');
        if (!await r.count())
            break;
        await r.fill(['helo', 'jumpa lagi', 'selamat pagi', 'terima kasih', 'selamat malam', 'maaf', 'ya', 'tidak'][i % 8]);
        await click('Check answer');
    }
    else if (await btn('Retry').count()) {
        await click('Retry');
        let r = p.locator('input[type=radio]:visible');
        if (await r.count() > 1) {
            await r.nth(1).check();
            await click('Check answer');
        }
    }
    else if (await btn('It fits').count()) {
        await click('It fits');
    }
    else if (await btn('Continue').count()) {
        await click('Continue');
    }
    else {
        console.log('review stop buttons', await p.getByRole('button').allTextContents());
        break;
    }
} await show('review end'); await click('Progress'); await show('progress'); console.log('file inputs', await p.locator('input[type=file]').count()); let download = p.waitForEvent('download', { timeout: 5000 }); await click('Download progress JSON'); let d = await download; await d.saveAs(require('node:path').join(require('node:os').tmpdir(), 'bm-agent-val-progress.json')); console.log('download', d.suggestedFilename()); await p.locator('input[type=file]').setInputFiles(require('node:path').join(require('node:os').tmpdir(), 'bm-agent-val-progress.json')); await show('import'); await new Promise(r => setTimeout(r, 800)); await show('import preview'); await p.getByRole('checkbox', { name: /I reviewed this preview/ }).check(); await click('Apply import'); await show('import result'); console.log('IMPORT STATUS', await p.getByRole('status').allTextContents()); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
