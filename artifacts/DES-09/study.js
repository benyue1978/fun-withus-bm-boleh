const states = {
  'pre-release': ['First stop opens 1 Feb 2027', 'The route opens at 00:00 MYT. Older stops remain available after launch.', ['View route']],
  'pre-release-detail': ['A route you can follow at your pace.', 'Each stop connects a place, a language choice, its explanation and a story. The first stop opens 1 Feb 2027 at 00:00 MYT.', ['View route']],
  'hint-1': ['Which reply tells the server you want the drink packed to go?', 'Hint 1: Look for the word that asks for takeaway.', ['Check answer']],
  'hint-2': ['Which reply tells the server you want the drink packed to go?', 'Hint 2: Bungkus is used when asking to pack food or a drink.', ['Check answer']],
  'complete': ['Edition complete', 'Next review 9 Feb 2027, 05:00 MYT.', ['Back to today','View route']],
  'today': ['Today', 'Day 08 · No reviews due. Next review 9 Feb, 05:00 MYT.', ['Continue edition','View route']],
  'review': ['Review', '5 reviews due · 9 Feb, 05:00 MYT.', ['Start review']],
  'zone-due': ['Review', '1 review due · 4 Jan, 16:00 America/New_York (UTC−05).', ['Start review']],
  'day-30': ['Today · Edition 30', 'Edition 17 is your oldest unfinished stop. Both are available.', ['Open edition 30','Catch up on edition 17']],
};
const key = new URL(location.href).searchParams.get('state') || 'today';
if (!Object.hasOwn(states,key)) throw new Error('Unknown study state');
const [title,description,actions] = states[key];
const active = ['review','zone-due'].includes(key) ? 'Review' : 'Today';
const study = document.querySelector('#study');
if (key === 'pre-release' || key === 'pre-release-detail') {
  const detail = key === 'pre-release-detail';
  study.innerHTML = `<header><span class="brand">BM Boleh</span><nav aria-label="Main navigation">${['Today','Route','Review','Pocket'].map(n=>`<span ${n==='Route'?'class="active" aria-current="page"':''}>${n}</span>`).join('')}</nav></header>
  <article class="today-layout"><p class="tag">Your route</p>
    <h1>${detail?'A route you can follow at your pace.':'The route opens 1 Feb 2027'}</h1>
    <p>The first stop opens at 00:00 MYT. You can explore the route now.</p>
    <div class="today-grid"><div class="route-column">
      <section class="route-track" aria-label="Route stops"><div class="stops">
        <div class="current-stop"><i></i><span>Day 01 · Unavailable</span></div>
        <div><i></i><span>Day 02 · Unavailable</span></div>
        <div><i></i><span>Day 03 · Unavailable</span></div>
      </div></section>
      <div class="review-summary"><h2>First stop · 1 Feb</h2><p>Available from 00:00 MYT.</p></div>
    </div><section class="mission"><p class="tag">ROUTE GUIDE</p><h2>What happens at each stop</h2>
      <p>Make a language choice, read the explanation, then open the linked story. Older stops remain available after launch.</p>
      <button>Back to today</button>
    </section></div>
  </article>`;
} else if (key === 'review' || key === 'zone-due') {
  const zoned = key === 'zone-due';
  study.innerHTML = `<header><span class="brand">BM Boleh</span><nav aria-label="Main navigation">${['Today','Route','Review','Pocket'].map(n=>`<span ${n==='Review'?'class="active" aria-current="page"':''}>${n}</span>`).join('')}</nav></header>
  <article class="today-layout"><p class="tag">Review due</p><h1>A word in a new setting</h1>
    <p>${zoned?'4 Jan 2026 · 16:00 America/New_York (UTC−05)':'Tuesday · 9 Feb 2027 · 05:00 MYT · Day 09 / 30'}</p>
    <div class="today-grid review-grid">
      <section class="review-prompt"><p class="tag">Position 1 of ${zoned?1:5} · ${zoned?1:5} due</p>
        <div class="review-rule"></div><p class="tag">Day 08 · Transfer practice</p>
        <h2>At a snack stall, you want to take a kuih with you for the bus. What would you say?</h2>
        <p>Choose one reply.</p>
        <div class="choices"><button>A · Bungkus, ya.</button><button>B · Makan sini.</button></div>
        <button disabled>Check answer</button>
      </section>
      <section class="review-reason"><p class="tag">WHY THIS IS DUE</p>
        <p>You saved this target after Day 08. Today’s transfer prompt uses a different place and purpose.</p>
        <p><strong>${zoned?'No other prompts follow this one.':'Four prompts follow this one.'}</strong></p>
        <button>Defer today</button>
      </section>
    </div>
  </article>`;
} else if (key === 'today' || key === 'day-30') {
  const final = key === 'day-30';
  const day = final ? 30 : 8;
  study.innerHTML = `<header><span class="brand">BM Boleh</span><nav aria-label="Main navigation">${['Today','Route','Review','Pocket'].map(n=>`<span ${n==='Today'?'class="active" aria-current="page"':''}>${n}</span>`).join('')}</nav></header>
  <article class="today-layout"><p class="tag">${final?'30 Jan 2026 · MYT':'Monday · 8 Feb 2027'}</p>
  <h1>${final?'Edition 30':'A drink for the road'}</h1>
  <p>Day ${String(day).padStart(2,'0')} / 30 · ${final?'Final stop':'Food &amp; Markets · Kopitiam'}</p>
  <div class="today-grid"><div class="route-column">
    <section class="route-track" aria-label="Route stops"><div class="stops">
      <div><i></i><span>Day ${String(day-1).padStart(2,'0')}</span></div>
      <div class="current-stop"><i></i><span>Day ${String(day).padStart(2,'0')} · Active</span></div>
      <div><i></i><span>${final?'Archive':'Day 09'}</span></div>
    </div></section>
    <div class="review-summary"><h2>${final?'Catch up remains available':'No reviews due'}</h2>
      <p>${final?'Edition 17 is your oldest unfinished stop.':'Day 08 transfer practice · next due 9 Feb 2027 at 05:00 MYT'}</p>
      ${final?'<button>Catch up on edition 17</button>':''}</div>
  </div>
  <section class="mission"><p class="tag">TODAY’S MISSION</p>
    <h2>${final?'Open the final stop':'At the kopitiam counter'}</h2>
    <p>${final?'Work through edition 30 while older stops remain available.':'Order a drink to take away. Choose the reply that gets it packed for the journey.'}</p>
    <p class="tag">${final?'Five language choices · then a linked story':'5 quick language choices · then a linked story'}</p>
    <button class="primary">${final?'Open edition 30':'Start today’s route'}</button>
  </section></div></article>`;
} else study.innerHTML = `<header><span class="brand">BM Boleh</span><nav aria-label="Main navigation">${['Today','Route','Review','Pocket'].map(n=>`<span ${n===active?'class="active" aria-current="page"':''}>${n}</span>`).join('')}</nav></header>
<article><div class="reading"><p class="tag">${key.startsWith('hint')?'Puzzle · Step 1 of 5':'Jalan Kata'}</p><h1>${title}</h1>
${key.startsWith('hint')?'<div class="progress" aria-label="Step 1 of 5"><i></i><i></i><i></i><i></i><i></i></div>':''}
<section><p class="tag">${key.startsWith('hint')?'Kopitiam':'Route update'}</p><p>${description}</p></section>
${key.startsWith('hint')?'<div class="choices">'+['Bungkus, ya.','Makan sini.','Kurang manis.'].map((s,i)=>`<button>${'ABC'[i]} · ${s}</button>`).join('')+'</div><p class="status" role="status">Choose an answer to continue.</p>':''}
<div class="actions">${actions.map((a,i)=>`<button class="${i===0?'primary':''}" ${key.startsWith('hint')?'disabled':''}>${a}</button>`).join('')}</div></div></article>`;
