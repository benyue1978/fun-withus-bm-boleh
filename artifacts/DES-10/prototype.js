import { starts, start, transition } from './machine.js';
const app=document.querySelector('#app'), controls=document.querySelector('#starts');
let state=start('pre-release');
const memory=document.querySelector('#memory');
for (const [id,fixture] of Object.entries(starts)) {
  const b=document.createElement('button');
  b.textContent=fixture.label;
  b.onclick=()=>{state=start(id);render()};
  controls.append(b);
}
const action=(label,id,value='',options='')=>`<button data-action="${id}" data-value="${value}" ${options}>${label}</button>`;
const primary=(label,id,options='')=>action(label,id,'','class="primary" '+options);
const card=(title,body)=>`<section><h2>${title}</h2>${body}</section>`;
const actions=(...items)=>`<div class="actions">${items.join('')}</div>`;
const track=(day,unavailable=false)=>`<section class="route-track" aria-label="Route stops"><div class="stops">${(unavailable?[1,2,3]:[day-1,day,day+1]).map(n=>
  `<div class="${n===day?'current-stop':''}"><i></i><span>Day ${String(n).padStart(2,'0')}${unavailable?' · Unavailable':n===day?' · Active':''}</span></div>`).join('')}</div></section>`;
function render() {
  const s=state;
  let title='', body='';
  switch(s.screen) {
    case 'pre': title='The route opens 1 Feb 2027';body=track(1,true)+card('First stop · Unavailable','<p>Opens at 00:00 MYT. The route is available to view.</p>'+primary('View route','route'));break;
    case 'route': title='Route';body=s.start==='pre-release'
      ? track(1,true)+card('Day 01 · Unavailable','<p>Opens 1 Feb 2027 at 00:00 MYT.</p>'+action('Back to today','today'))
      : track(8)+card('Day 08 · Food & Markets','<p>Oldest unfinished stop.</p>'+actions(primary('Open edition 08','catchup'),action('Archive','archive'),action('Today','today')));break;
    case 'today': title='A drink for the road';body=`<p>Day 08 / 30 · Food &amp; Markets · Kopitiam</p><div class="today-grid"><div>`+track(8)+
      '<div class="review-summary"><h2>No reviews due</h2><p>Next due 9 Feb 05:00 MYT.</p></div></div>'+
      '<section class="mission"><p class="tag">TODAY’S MISSION</p><h2>At the kopitiam counter</h2><p>Order a drink to take away.</p>'+
      actions(primary('Start today’s route','open'),action('View route','route'))+'</section></div>';break;
    case 'returning': title='Today · Day 09';body='<p>Day 09 / 30</p><div class="today-grid"><div>'+track(9)+
      '<div class="review-summary"><h2>5 reviews due</h2>'+actions(action('Start review','review'))+'</div></div>'+
      '<section class="mission"><p class="tag">TODAY’S MISSION</p><h2>Edition 09</h2><p>Edition 08 is your oldest unfinished stop.</p>'+
      actions(primary('Continue today','open'),action('View route','route'),action('Archive','archive'))+'</section></div>';break;
    case 'edition-today': title='Edition 09';body=card('Today’s stop','<p>Today remains available while you catch up.</p>'+actions(action('View route','route'),action('Back to today','today')));break;
    case 'archive': title='Archive';body=card('Day 08 · Unfinished','<p>Oldest incomplete edition.</p>'+actions(primary('Continue edition 08','catchup'),action('Today','today')));break;
    case 'puzzle': title='Kopitiam counter';body=card('Which reply tells the server you want the drink packed to go?',
      '<p>You are ordering a drink at a Malaysian kopitiam counter and want to take it away.</p>'+
      (s.hint? `<p role="status">Hint ${s.hint}: ${s.hint===1?'Look for the word that asks for takeaway.':'Bungkus is used when asking to pack food or a drink.'}</p>`:'')+
      '<div class="choices">'+['Bungkus, ya.','Makan sini.','Kurang manis.'].map((v,i)=>action('ABC'[i]+' · '+v,'choose','abc'[i],`aria-pressed="${s.choice==='abc'[i]}"`)).join('')+'</div>'+
      actions(primary('Check answer','check',s.choice?'':'disabled'),action('Show hint','hint','',s.hint===2?'disabled':'')));break;
    case 'wrong': title='Try again';body=card('That reply stays here','<p>'+(s.choice==='b'?'Makan sini means eating here.':'Kurang manis asks for less sweetness.')+' Look for the takeaway request.</p>'+primary('Retry','retry'));break;
    case 'correct': title='That fits the situation';body=card('Bungkus, ya.','<p>The reply asks for the drink to be packed.</p>'+ (s.hint?'<p>Completed with a hint.</p>':'')+primary('Open Spark','spark'));break;
    case 'spark': title='Spark · Bungkus';body=card('A word for packing','<p>Save this target to your Pocket.</p>'+primary('Save to Pocket','save'));break;
    case 'pending': title='Save pending';body=card('Your choice is retained','<p role="status">'+(s.pending==='memory'?'The journal could not be written. Closing this page may lose this action. Retry in this session.':'The local journal holds the pending save. Retry when connected.')+'</p>'+
      actions(s.offline?action('Reconnect','connect'):'',primary('Retry save','retry',s.offline?'disabled':'')));break;
    case 'saved': title='Saved to Pocket';body=card('Save confirmed','<p role="status">Bungkus is saved.</p>'+primary('Finish edition','finish'));break;
    case 'complete': title='Edition complete';body=card('Day 08 complete','<p>Next review 9 Feb at 05:00 MYT.</p>'+actions(action('View route','route'),action('Back to today','today')));break;
    case 'review': title='A word in a new setting';body='<div class="today-grid review-grid"><section class="review-prompt">'+
      `<p class="tag">Position ${s.position||1} · ${s.count} due</p><div class="review-rule"></div>`+
      '<h2>At a snack stall, you want to take a kuih with you for the bus. What would you say?</h2><p>Choose one reply.</p>'+
      '<div class="choices">'+['Bungkus, ya.','Makan sini.'].map((v,i)=>action('AB'[i]+' · '+v,'choose','ab'[i],`aria-pressed="${s.choice==='ab'[i]}"`)).join('')+'</div>'+
      actions(primary('Check answer','check',s.choice?'':'disabled'))+'</section>'+
      '<section class="review-reason"><p class="tag">WHY THIS IS DUE</p><p>Transfer practice for a saved target.</p>'+
      `<p>${s.zone} · ${s.start==='single-due'?'4 Jan 16:00 UTC−05':'9 Feb 05:00 MYT'}</p>`+
      action('Defer today','defer')+'</section></div>';break;
    case 'review-feedback': title=s.choice==='a'?'That fits the situation':'Review this reply';body=card('Bungkus, ya.',
      '<p>Ask for the kuih to be packed for the bus.</p><p>'+(s.choice==='a'?'The next review moves to a later date.':'The next review returns to the first stage.')+'</p>'+primary('Continue','advance'));break;
    case 'empty': title='No reviews due';body=card('Queue empty','<p>There are no more due prompts.</p>'+action('Today','today'));break;
    case 'deferred': title='Review deferred';body=card('Come back later','<p>The review stage stays unchanged.</p>'+action('Today','today'));break;
  }
  app.innerHTML=`<header><span class="brand">BM Boleh</span><span>${s.offline?'Offline':''}</span></header><article><p class="tag">Jalan Kata</p><h1>${title}</h1>${body}</article>`;
  for(const b of app.querySelectorAll('[data-action]')) b.onclick=()=>{
    const next=transition(state,b.dataset.action,b.dataset.value,memory.checked);
    const changed=next.screen!==state.screen;
    const actionId=b.dataset.action, value=b.dataset.value;
    state=next;render();
    if(!changed) {
      const replacement=[...app.querySelectorAll('[data-action]')].find(el=>el.dataset.action===actionId&&el.dataset.value===value&&!el.disabled);
      replacement?.focus();
    }
    if(changed) {const h=app.querySelector('h1');h.tabIndex=-1;h.focus()}
  };
}
render();
