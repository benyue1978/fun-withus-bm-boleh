const { chromium } = require('@playwright/test');
(async () => {
    const b = await chromium.launch();
    const c = await b.newContext({ viewport: { width: 320, height: 720 } });
    const p = await c.newPage();
    await p.goto('http://127.0.0.1:5176/learn');
    await p.waitForTimeout(600);
    async function key(k) { await p.keyboard.press(k); await p.waitForTimeout(35); }
    async function focus() { return p.evaluate(() => ({ tag: document.activeElement.tagName, type: document.activeElement.type, text: document.activeElement.textContent.trim(), html: document.activeElement.outerHTML.slice(0, 140) })); }
    async function find(fn) { for (let i = 0; i < 100; i++) {
        let f = await focus();
        if (fn(f))
            return f;
        await key('Tab');
    } throw Error('not found'); }
    async function click(t) { await find(f => f.text === t); await key('Enter'); await p.waitForTimeout(100); }
    await click('Start lesson');
    for (let i = 0; i < 8; i++) {
        console.log('STEP', i + 1, await p.locator('main').innerText());
        let f = await find(f => f.type === 'radio');
        console.log('radio', f, await p.locator('input[type=radio]').evaluateAll(es => es.map(e => ({ v: e.value, label: e.parentElement.textContent }))));
        if (i === 0)
            await key('ArrowRight');
        else
            await key('Space');
        await click('Check answer');
        console.log('feedback', await p.locator('main h1').allTextContents(), await focus());
        let body = await p.locator('main').innerText();
        if (body.includes('Try again')) {
            await click('Retry');
            await find(f => f.type === 'radio');
            await key('ArrowRight');
            await click('Check answer');
            console.log('retry', await p.locator('main h1').allTextContents());
        }
        if ((await p.locator('main').innerText()).includes('Continue'))
            await click('Continue');
        else
            break;
    }
    await p.waitForTimeout(500);
    console.log('story focus', await focus());
    await c.setOffline(true);
    await click('Selamat malam');
    console.log('word view', (await p.locator('main').innerText()).slice(-1100), 'focus', await focus());
    await click('Save to Pocket');
    console.log('save', (await p.locator('main').innerText()).slice(-450), 'focus', await focus());
    await click('Finish edition');
    await p.waitForTimeout(400);
    await click('Archive');
    console.log('archive focus', await focus());
    let f = await find(f => f.tag === 'SUMMARY' && f.text.includes('Food and payment'));
    await key('Enter');
    console.log('group', await p.locator('details.archive-group').nth(1).evaluate(e => e.open), 'focus', await focus());
    await p.reload();
    await p.waitForTimeout(500);
    console.log('reload focus', await focus(), 'heading', await p.locator('main h1').allTextContents());
    await click('Explore');
    let sf = await find(f => f.type === 'search');
    await p.keyboard.type('malam');
    await p.waitForTimeout(200);
    console.log('marks', await p.locator('mark').allTextContents(), 'search focus', await focus());
    await click('Read story');
    await p.waitForTimeout(500);
    console.log('read focus', await focus(), 'heading', await p.locator('main h1').allTextContents());
    await click('terima kasih');
    console.log('new word', await focus(), (await p.locator('main').innerText()).slice(-340));
    await click('Save to Pocket');
    console.log('new save', await focus(), (await p.locator('main').innerText()).slice(-220));
    await p.reload();
    await p.waitForTimeout(500);
    console.log('story offline reload heading', await p.locator('main h1').allTextContents(), 'focus tag', (await focus()).tag);
    await b.close();
})().catch(e => { console.error(e); process.exit(1); });
