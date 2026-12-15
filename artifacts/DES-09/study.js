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
study.innerHTML = `<header><span class="brand">BM Boleh</span><nav aria-label="Main navigation">${['Today','Route','Review','Pocket'].map(n=>`<span ${n===active?'class="active" aria-current="page"':''}>${n}</span>`).join('')}</nav></header>
<article><div class="reading"><p class="tag">${key.startsWith('hint')?'Puzzle · Step 1 of 5':'Jalan Kata'}</p><h1>${title}</h1>
${key.startsWith('hint')?'<div class="progress" aria-label="Step 1 of 5"><i></i><i></i><i></i><i></i><i></i></div>':''}
<section><p class="tag">${key.startsWith('hint')?'Kopitiam':'Route update'}</p><p>${description}</p></section>
${key.startsWith('hint')?'<div class="choices">'+['Bungkus, ya.','Makan sini.','Kurang manis.'].map((s,i)=>`<button>${'ABC'[i]} · ${s}</button>`).join('')+'</div><p class="status" role="status">Choose an answer to continue.</p>':''}
<div class="actions">${actions.map((a,i)=>`<button class="${i===0?'primary':''}" ${key.startsWith('hint')?'disabled':''}>${a}</button>`).join('')}</div></div></article>`;
