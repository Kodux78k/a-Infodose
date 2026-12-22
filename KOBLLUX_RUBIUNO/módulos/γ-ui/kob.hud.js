/* kob.hud.js · KOBLLUX v13 · ∆° */
(function(){
'use strict';
if (window.KOBLLUX?.hud) return;
if (!window.KOBLLUX?.core){ console.warn('[kob.hud] core ausente'); return; }

const K = window.KOBLLUX;
const { state } = K;
const $ = (s,r=document)=>r.querySelector(s);

const bar = $('#kobllux_barra');
if(!bar){ console.warn('[kob.hud] #kobllux_barra ausente'); return; }
const toggleBtn = $('#toggleBtn');
const frame = $('#content-frame') || $('#frame') || $('#navFrame') || document.querySelector('iframe');

const IDLE_TIME = 9000;
let idleTimer=null;
function resetIdle(){
  bar.classList.remove('idle');
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{ if(!state.isCollapsed) bar.classList.add('idle'); }, IDLE_TIME);
}

function applyPosition(x,y){
  const maxX=innerWidth-bar.offsetWidth, maxY=innerHeight-bar.offsetHeight;
  x=Math.max(0,Math.min(maxX,x)); y=Math.max(0,Math.min(maxY,y));
  bar.style.left=x+'px'; bar.style.top=y+'px';
  bar.classList.remove('snap-side','snap-side-right','snap-top','floating');
  if(y<=40) bar.classList.add('kobllux_snap-topo');
  else if(x<=40) bar.classList.add('snap-side');
  else if(x>=maxX-40) bar.classList.add('snap-side-right');
  else bar.classList.add('floating');
}

function snapToEdges(){
  bar.style.transition='all .36s cubic-bezier(.175,.885,.32,1.275)';
  const r=bar.getBoundingClientRect();
  let x=r.left, y=r.top;
  if(y<40){ y=0; x=(innerWidth-r.width)/2; }
  else { if(x<40) x=0; if(x>innerWidth-r.width-40) x=innerWidth-r.width; }
  applyPosition(x,y);
  try{ localStorage.setItem('kobllux:barra-pos',JSON.stringify({x,y})); }catch{}
  setTimeout(()=>bar.style.transition='',420);
}

// Restore
try{
  const s=JSON.parse(localStorage.getItem('kobllux:barra-pos')||'{"x":20,"y":120}');
  applyPosition(s.x,s.y);
}catch{ applyPosition(20,120); }
if(state.isCollapsed) bar.classList.add('is-collapsed');

// Drag
let dragging=false, start={x:0,y:0,ox:0,oy:0};
bar.addEventListener('pointerdown',e=>{
  if(e.target.closest('.symbol-button')||e.target.closest('button')) return;
  dragging=true; bar.classList.add('is-dragging');
  const r=bar.getBoundingClientRect();
  start={x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top};
  try{ bar.setPointerCapture(e.pointerId); }catch{}
});
bar.addEventListener('pointermove',e=>{
  if(!dragging) return;
  bar.style.transition='none';
  applyPosition(e.clientX-start.ox, e.clientY-start.oy);
});
bar.addEventListener('pointerup',e=>{
  if(!dragging) return;
  dragging=false; bar.classList.remove('is-dragging');
  try{ bar.releasePointerCapture(e.pointerId); }catch{}
  snapToEdges();
});

// Collapse
toggleBtn?.addEventListener('click',()=>{
  state.isCollapsed=!state.isCollapsed;
  bar.classList.toggle('is-collapsed',state.isCollapsed);
  try{ localStorage.setItem('kobllux:barra-colapsada',state.isCollapsed); }catch{}
  setTimeout(snapToEdges,320);
});

// Idle
['mousemove','touchstart','mousedown','pointerdown'].forEach(ev=>{
  window.addEventListener(ev,resetIdle,{passive:true});
});
resetIdle();

// Clique nos symbol-buttons
bar.addEventListener('click',ev=>{
  const btn=ev.target.closest('.symbol-button'); if(!btn) return;
  if(btn.dataset?.url){
    const url=String(btn.dataset.url).trim();
    if(url){
      try{
        if(frame && 'src' in frame) frame.src=url;
        localStorage.setItem('kobllux:ultima-url',url);
        window.dispatchEvent(new CustomEvent('kobllux:abrindo',{detail:{url}}));
      }catch(e){ console.warn('[kob.hud] iframe',e); }
    }
    return;
  }
  const id=(btn.id||btn.dataset.id||btn.dataset.action||'').toString();
  const T=window.KOBLLUX;
  switch(id){
    case 'btn-play':
      state.isSpeaking ? T.stopSpeech?.() : T.startSpeech?.();
      break;
    case 'btn-next':
      state.currentBlockIdx=Math.min((state.blocks||[]).length-1,(state.currentBlockIdx||0)+1);
      if(state.isSpeaking) T.startSpeech?.();
      break;
    case 'btn-prev':
      state.currentBlockIdx=Math.max(0,(state.currentBlockIdx||0)-1);
      if(state.isSpeaking) T.startSpeech?.();
      break;
    case 'btn-arch':
      T.updateArchetype?.((state.archIdx||0)+1);
      break;
    case 'tts-stop':
      T.stopSpeech?.();
      break;
  }
},{passive:true});

window.KOBLLUX = Object.assign(window.KOBLLUX,{ hud:true, applyPosition, snapToEdges });
console.log('[kob.hud] ✓');
})();