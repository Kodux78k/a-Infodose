

/* Δ62 · Idle adaptativo · fila de relevância local. */
(() => {
  'use strict';
  const C=window.IFSWCore;
  const config={
    soft:3600,deep:7800,multipliers:[1,3,5],returnWindow:39000,decay:78000,
    timings:{main:{soft:2400,deep:6000},header:{soft:3600,deep:7800},dock:{soft:4800,deep:9600},symbol:{soft:3600,deep:7800},fleet:{soft:6000,deep:12000}},
    reveal:1800, masters:[78000,39000]
  };
  function timing(node){
    if(node.id==='main-header')return config.timings.main;
    if(node.id==='dock')return config.timings.dock;
    if(node.id==='symbolBar')return config.timings.symbol;
    if(node.id==='d41-quick'||node.id==='d41-fleet')return config.timings.fleet;
    return config.timings.header;
  }
  const records=new Map();
  const selector='#main-header,#dock,#symbolBar,#d41-quick,#d41-fleet,#stackWrap > .session-window > .win-hdr';
  let lastComponent=null,queued=false,timer;
  let masters=[];
  function visible(node){
    if(!node?.isConnected || !node.getClientRects().length)return false;
    if(node.matches('.header-hidden') || node.closest('.minimized,.d45-immersive'))return false;
    return getComputedStyle(node).visibility!=='hidden';
  }
  function updateMasters(now,preferred){
    const candidates=[preferred,...masters,document.getElementById('main-header'),document.getElementById('symbolBar'),C.state.activeWindow?.querySelector('.win-hdr'),...records.keys()];
    const next=[...new Set(candidates)].filter(n=>records.has(n)&&visible(n)).slice(0,2);
    for(const [node,r] of records){
      const slot=next.indexOf(node)+1;
      if(slot && r.master!==slot)r.last=now;
      r.master=slot;
      if(slot)node.dataset.ifIdleMaster=String(slot);else delete node.dataset.ifIdleMaster;
    }
    masters=next;
  }
  function limits(node,r){
    const t=timing(node),m=config.multipliers[r.level-1];
    const deep=Math.max(t.deep*m,r.master?config.masters[r.master-1]:0);
    return {deep,soft:Math.max(t.soft*m,r.master?Math.round(config.masters[r.master-1]*.7):0)};
  }
  const scope=C.namespace||location.pathname;
  const storageKey='ifsw:d62:idle:'+scope;
  let memory={};
  try{memory=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{}
  function persist(){try{const rows=Object.entries(memory).sort((a,b)=>b[1].last-a[1].last).slice(0,100);memory=Object.fromEntries(rows);localStorage.setItem(storageKey,JSON.stringify(memory));}catch{}}
  function key(node){return node.id||'header:'+node.closest('.session-window')?.id;}
  function focus(node){try{return node.matches(':focus-visible')||!!node.querySelector(':focus-visible');}catch{return false;}}
  function decay(r,now){const age=now-r.relevanceAt;if(age>=config.decay){r.level=Math.max(1,r.level-Math.floor(age/config.decay));r.relevanceAt=now;}}
  function paint(node,r,now){
    decay(r,now);
    const age=now-r.last,t=limits(node,r);
    const state=focus(node)?'active':r.revealUntil>now?'reveal':age>=t.deep?'idle':age>=t.soft?'soft':'active';
    if(node.dataset.ifIdle!==state)node.dataset.ifIdle=state;
    if(node.dataset.ifIdleLevel!==String(r.level))node.dataset.ifIdleLevel=String(r.level);
    if(node.id==='symbolBar'){node.classList.toggle('d59-idle-bg',state!=='active');node.classList.toggle('d59-idle',state==='idle');}
  }
  function wake(node,intent=false){
    const r=records.get(node);if(!r)return;
    const now=Date.now();decay(r,now);
    const returning=r.lastIntent>0&&now-r.lastIntent<=config.returnWindow&&(lastComponent!==node||r.returned===true||now-r.last>=timing(node).soft*config.multipliers[r.level-1]);
    if(!intent && node.dataset.ifIdle!=='active')r.returned=true;
    if(intent){updateMasters(now,node);if(returning&&now-r.lastIntent>=350)r.level=Math.min(3,r.level+1);r.returned=false;r.lastIntent=now;r.relevanceAt=now;lastComponent=node;memory[key(node)]={level:r.level,last:now};persist();}
    r.revealUntil=0;r.last=now;paint(node,r,now);
  }
  const events=['pointerdown','pointerenter','pointermove','wheel','focusin','focusout','keydown','click'];
  function refresh(){queued=false;for(const [node,r] of records){if(!node.isConnected){for(const evt of events)node.removeEventListener(evt,r.listener);records.delete(node);if(lastComponent===node)lastComponent=null;}}
    document.querySelectorAll(selector).forEach(node=>{if(records.has(node))return;const now=Date.now(),saved=memory[key(node)];const r={last:now,lastIntent:0,relevanceAt:Number(saved?.last)||now,level:Math.min(3,Math.max(1,Number(saved?.level)||1)),move:0};
      r.listener=e=>{if(e.type==='pointermove'){if(nowMove(r)<180)return;}const intentional=e.type==='pointerdown'||e.type==='keydown'||(e.type==='click'&&e.detail===0);wake(node,intentional);};
      records.set(node,r);for(const evt of events)node.addEventListener(evt,r.listener,{passive:true});paint(node,r,now);
    });
  }
  function nowMove(r){const now=Date.now(),d=now-r.move;if(d>=180)r.move=now;return d;}
  function schedule(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
  function grip(e){const node=e.target.closest?.('.d45-grip')?.closest('.session-window')?.querySelector('.win-hdr');if(node)wake(node,true);}
  function init(){refresh();updateMasters(Date.now());
    const header=document.getElementById('main-header');
    if(header){
      let hidden=header.classList.contains('header-hidden');
      new MutationObserver(()=>{
        const next=header.classList.contains('header-hidden');
        if(hidden&&!next){const r=records.get(header);if(r){const now=Date.now();r.revealUntil=now+config.reveal;paint(header,r,now);}}
        hidden=next;
      }).observe(header,{attributes:true,attributeFilter:['class']});
    }
    new MutationObserver(changes=>{
      for(const change of changes){const win=change.target;if(!win.matches?.('.session-window'))continue;
        const node=win.querySelector('.win-hdr'),r=records.get(node);if(!r)continue;
        const was=(change.oldValue||'').split(/\s+/).includes('d45-immersive');
        if(was&&!win.classList.contains('d45-immersive')){const now=Date.now();r.revealUntil=now+config.reveal;paint(node,r,now);}
      }
    }).observe(C.stackWrap,{attributes:true,attributeOldValue:true,subtree:true,attributeFilter:['class']});timer=setInterval(()=>{if(document.hidden)return;const now=Date.now();updateMasters(now);for(const [node,r] of records)paint(node,r,now);},300);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});document.addEventListener('pointerdown',grip,true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const node of records.keys())wake(node);});}
  window.IFSWIdleFleet={refresh:schedule,wake:()=>{for(const node of records.keys())wake(node);},state:()=>[...records].map(([n,r])=>({id:key(n),level:r.level,phase:n.dataset.ifIdle,master:r.master||0,deepMs:limits(n,r).deep,softMs:limits(n,r).soft})),config};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


