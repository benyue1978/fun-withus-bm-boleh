// Design-only deterministic transitions. No clock, storage or network is accessed.
export const starts = {
  'pre-release':{label:'Before release',screen:'pre',now:'2027-01-31T15:59:59Z',zone:'Asia/Kuala_Lumpur'},
  'first-run':{label:'Released first run',screen:'today',now:'2027-02-07T16:00:00Z',zone:'Asia/Kuala_Lumpur'},
  returning:{label:'Returning / catch-up',screen:'returning',now:'2027-02-09T00:00:00Z',zone:'Asia/Kuala_Lumpur',count:5},
  'single-due':{label:'Single due item',screen:'review',now:'2026-01-04T21:00:00Z',zone:'America/New_York',count:1},
  offline:{label:'Offline / pending save',screen:'spark',now:'2027-02-08T04:00:00Z',zone:'Asia/Kuala_Lumpur',offline:true}
};
export function start(id) {
  if (!starts[id]) throw new Error('Unknown start');
  return {...starts[id],start:id,choice:null,hint:0,saved:false,pending:null};
}
export function transition(s, action, value, memoryOnly=false) {
  const go = (screen,more={})=>({...s,screen,...more});
  switch (action) {
    case 'route': if (['pre','today','returning','archive','complete','edition-today'].includes(s.screen)) return go('route'); break;
    case 'today': if (s.screen==='pre'||(s.start==='pre-release')) return go('pre'); return go(s.start==='returning'?'returning':'today');
    case 'open': if (s.screen==='returning') return go('edition-today');
      if (s.screen==='today') return go('puzzle',{edition:8,choice:null,hint:0}); break;
    case 'archive': if (s.start!=='pre-release' && ['route','returning'].includes(s.screen)) return go('archive'); break;
    case 'catchup': if (s.start!=='pre-release' && ['route','archive','returning'].includes(s.screen)) return go('puzzle',{edition:8,choice:null,hint:0}); break;
    case 'choose': if (['puzzle','review'].includes(s.screen)&&['a','b','c'].includes(value)) return go(s.screen,{choice:value}); break;
    case 'hint': if (s.screen==='puzzle') return go('puzzle',{hint:Math.min(2,s.hint+1)}); break;
    case 'check':
      if (s.screen==='puzzle'&&s.choice) return go(s.choice==='a'?'correct':'wrong');
      if (s.screen==='review'&&s.choice) return go('review-feedback');
      break;
    case 'retry': if (s.screen==='wrong') return go('puzzle',{choice:null});
      if (s.screen==='pending' && !s.offline) return go('saved',{offline:false,pending:null,saved:true}); break;
    case 'spark': if (s.screen==='correct') return go('spark'); break;
    case 'save': if (s.screen==='spark') return s.offline
      ? go('pending',{pending:memoryOnly?'memory':'journal'}) : go('saved',{saved:true}); break;
    case 'connect': if (s.screen==='pending') return go('pending',{offline:false}); break;
    case 'finish': if (s.screen==='saved') return go('complete'); break;
    case 'review': if (['returning','today','complete'].includes(s.screen)&&s.count>0) return go('review',{choice:null,position:1}); break;
    case 'advance': if (s.screen==='review-feedback') return s.count===1
      ? go('empty',{count:0,choice:null}) : go('review',{count:s.count-1,position:(s.position||1)+1,choice:null}); break;
    case 'defer': if (s.screen==='review') return go('deferred'); break;
  }
  return s;
}
