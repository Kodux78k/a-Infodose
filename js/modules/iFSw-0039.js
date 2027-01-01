
(()=>{
'use strict';

const NS=Symbol.for('kx:session');
const HANDLES=Symbol.for('kx:handles');
const ALCA_GRIP=Symbol.for('kx:alca:grip');
const ALCA_PULL=Symbol.for('kx:alca:pull');
const TOPBAR_NS=Symbol.for('kx:topbar-handle');

const DEFAULT_SRC='https://www.infodose.com.br';
const MIN=39,HEADER_H=52;
const DRAG_THRESHOLD=5,COLLAPSE_MARGIN=30;
const HOLD_DELAY=500;
const STORAGE='kx:session:state:v25';

let zCounter=1000;
let DEFAULT_TARGET=null;
const timers=new Map();

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const stackWrap=$('#stackWrap');
const dock=$('#dock');

const saveLater=(()=>{
  let timer;
  return ()=>{
    clearTimeout(timer);
    timer=setTimeout(saveStates,180);
  };
})();

/* STATE */

function getState(win){
  if(win.classList.contains('minimized'))return 'MINIMIZED';
  if(win.classList.contains('maximized')){
    if(win.classList.contains('collapsed'))return 'MAX_COLLAPSED';
    return win.classList.contains('peeked')?'MAX_PEEKED':'MAXIMIZED';
  }
  if(win.classList.contains('collapsed'))return 'COLLAPSED';
  if(win.classList.contains('peeked'))return 'PEEKED';
  return 'NORMAL';
}

function setState(win,state){
  if(!win)return;
  const max=state.startsWith('MAX');
  if(!document.startViewTransition||max===win.classList.contains('maximized')||matchMedia('(prefers-reduced-motion:reduce)').matches)return applyState(win,state);
  win.style.viewTransitionName=win.id;
  win.classList.add('resizing');
  document.startViewTransition(()=>applyState(win,state)).finished.finally(()=>{
    win.style.viewTransitionName='';
    win.classList.remove('resizing');
  });
}

function applyState(win,state){

  win.classList.remove(
    'peeked','collapsed','maximized','minimized'
  );

  win.inert=false;

  if(state.endsWith('PEEKED'))win.classList.add('peeked');
  if(state.endsWith('COLLAPSED'))win.classList.add('collapsed');

  if(state.startsWith('MAX')){
    win.classList.add('maximized');
    win.style.setProperty('--max-left','0px');
    win.style.setProperty('--max-top','0px');
    win.style.setProperty('--max-width',innerWidth+'px');
    win.style.setProperty('--max-height',innerHeight+'px');
  }else{
    win.style.removeProperty('--max-left');
    win.style.removeProperty('--max-top');
    win.style.removeProperty('--max-width');
    win.style.removeProperty('--max-height');
  }

  if(state==='MINIMIZED'){
    win.classList.add('minimized');
    win.inert=true;
    createDockButton(win);
  }else{
    $(`#dock-${CSS.escape(win.id)}`)?.remove();
  }

  setHeaderOffset(win,0);
  bringToFront(win);
  saveLater();
}

function advanceCompact(win){
  const state=getState(win);

  if(state==='NORMAL')setState(win,'PEEKED');
  else if(state==='PEEKED')setState(win,'COLLAPSED');
  else if(state==='COLLAPSED')setState(win,'NORMAL');
  else if(state==='MAXIMIZED')setState(win,'MAX_PEEKED');
  else if(state==='MAX_PEEKED')setState(win,'MAX_COLLAPSED');
  else if(state==='MAX_COLLAPSED')setState(win,'MAXIMIZED');
}

function togglePeek(win){advanceCompact(win)}
function toggleCollapse(win){advanceCompact(win)}
function normalizeSession(win){setState(win,'NORMAL')}

/* STORAGE */

function saveStates(){
  const states=$$('.session-window').map(win=>{
    const frame=$('.win-frame',win);
    return {
      id:win.id,
      name:frame?.name,
      src:frame?.getAttribute('src'),
      dynamic:!!win.dataset.dynamic,
      vars:['--w','--h','--peek-h'].map(v=>win.style.getPropertyValue(v)),
      classes:['peeked','collapsed','maximized','minimized']
        .filter(c=>win.classList.contains(c)),
      headerOffset:win.dataset.headerOffset||'0'
    };
  });

  try{localStorage.setItem(STORAGE,JSON.stringify(states))}
  catch(e){console.warn('[KxTsK] Storage indisponível',e)}
}

function recreateDynamicSession(state){
  const frame=document.createElement('iframe');
  frame.className='win-frame';
  frame.dataset.runtime='nav';
  frame.name=state.name||('iFSw-'+crypto.randomUUID().slice(0,8));
  frame.src=state.src||'about:blank';
  frame.setAttribute('allow','fullscreen; accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture');

  const win=document.createElement('section');
  win.className='session-window';
  win.id=state.id;
  win.dataset.dynamic='1';
  win.dataset.headerOffset=state.headerOffset||'0';
  win.appendChild(buildChrome());
  win.appendChild(frame);
  stackWrap.appendChild(win);
  wireSession(win);
  return win;
}

function restoreStates(){
  let states;
  try{states=JSON.parse(localStorage.getItem(STORAGE)||'[]')}
  catch{return}
  if(!Array.isArray(states))return;

  for(const state of states){
    let win=document.getElementById(state.id);
    if(!win&&state.dynamic&&state.src)win=recreateDynamicSession(state);
    if(!win)continue;

    ['--w','--h','--peek-h'].forEach((v,i)=>{
      if(state.vars?.[i])win.style.setProperty(v,state.vars[i]);
    });

    if(state.src){
      const f=$('.win-frame',win);
      if(f&&f.getAttribute('src')!==state.src)f.setAttribute('src',state.src);
    }

    if(state.classes?.includes('maximized')){
      win.style.setProperty('--max-width',innerWidth+'px');
      win.style.setProperty('--max-height',innerHeight+'px');
    }
    win.classList.remove('peeked','collapsed','maximized','minimized');
    state.classes?.forEach(c=>{
      if(['peeked','collapsed','maximized','minimized'].includes(c))win.classList.add(c);
    });

    win.dataset.headerOffset=state.headerOffset||'0';
    setHeaderOffset(win,Number(win.dataset.headerOffset||0));

    if(win.classList.contains('minimized')){
      win.inert=true;
      createDockButton(win);
    }
  }
}

/* Z ORDER */

function bringToFront(win){
  if(!win)return;
  win.style.zIndex=++zCounter;
  showActive(win);
}

function labelOf(win){
  const f=$('.win-frame',win);
  if(!f)return 'sessão';
  if($('.win-ws',win))return 'Workspace';
  try{ const t=f.contentDocument?.title; if(t)return t; }catch{}
  try{ const u=new URL(f.src); return u.hostname.replace(/^www\./,'')+(u.pathname==='/'?'':u.pathname); }
  catch{ return f.name||'sessão'; }
}

function showActive(win){
  const el=$('#brandSub'), f=$('.win-frame',win);
  if(el&&f)el.textContent=labelOf(win);
}

/* HEADER OFFSET */

function setHeaderOffset(win,value){
  const header=$('.win-hdr',win);
  const alca=$('.win-alca',win);
  if(!header||!alca)return;

  value=clamp(value,0,HEADER_H);
  win.dataset.headerOffset=value;
  header.style.transform=`translateY(-${value}px)`;
  alca.style.top=`${HEADER_H-value}px`;
}

/* WINDOW ACTIONS */

function maximizeWindow(win){
  if(!win)return;
  if(getState(win).startsWith('MAX'))setState(win,'NORMAL');
  else setState(win,'MAXIMIZED');
}

function createDockButton(win){
  if($(`#dock-${CSS.escape(win.id)}`))return;

  const b=document.createElement('button');
  b.className='dock-bubble';
  b.id='dock-'+win.id;
  b.textContent='۞ '+labelOf(win);
  b.title='Restaurar';

  b.addEventListener('click',()=>{
    b.remove();
    win.classList.remove('minimized');
    win.inert=false;
    bringToFront(win);
    saveLater();
  });

  dock.appendChild(b);
}

function minimizeWindow(win){
  setState(win,'MINIMIZED');
}

function closeWindow(win){
  $(`#dock-${CSS.escape(win.id)}`)?.remove();
  win.remove();
  saveLater();
}

/* URL */

function setFrameUrl(win,url){
  if(String(url||'').trim())$('.win-ws',win)?.remove();
  const frame=$('.win-frame',win);
  if(!frame)return;
  let clean=String(url||'').trim();
  if(!clean)return;
  if(!/^https?:\/\//i.test(clean))clean='https://'+clean;
  frame.src=clean;
  const input=$('.win-urlbar',win);
  if(input)input.value=clean;
  saveLater();
}

/* FIT NEIGHBORS — API MANUAL */

/* RESIZE */

function ensureHandles(host){
  if(!host||host[HANDLES])return;
  host[HANDLES]=true;

  let lastCornerTap=0;
  const modes=[['resize-y','y'],['resize-x','x'],['resize-corner','xy']];

  for(const [cls,mode] of modes){
    const h=document.createElement('div');
    h.className='resize-handle '+cls;
    host.appendChild(h);
    if(mode==='xy')markIdle(h);

h.addEventListener('pointerdown',e=>{
  if(e.button>0)return;

  // Se estiver compactada, abre antes de medir.
  // A altura inline original continua preservada.
  const state=getState(host);

  if(state.endsWith('COLLAPSED')){
    applyState(host,state==='COLLAPSED'?'NORMAL':'MAXIMIZED');
  }

  if(state==='MINIMIZED')return;

  if(mode==='xy'){
    const now=Date.now();

    if(now-lastCornerTap<350){
      e.preventDefault();
      e.stopPropagation();
      lastCornerTap=0;
      maximizeWindow(host);
      return;
    }

    lastCornerTap=now;
  }

  const r=host.getBoundingClientRect();
  const sx=e.clientX,sy=e.clientY;
  const sw=r.width,sh=r.height;
  const max=host.classList.contains('maximized');

  h.setPointerCapture(e.pointerId);
  e.preventDefault();
  e.stopPropagation();
  host.classList.add('resizing');

  const ac=new AbortController();
  let raf=0;

  const move=ev=>{
    cancelAnimationFrame(raf);

    raf=requestAnimationFrame(()=>{
      if(mode.includes('x')){
        const width=clamp(
          sw+ev.clientX-sx,
          MIN,
          max
            ?innerWidth
            :Math.max(MIN,stackWrap.getBoundingClientRect().width)
        );

        if(max){
          host.style.setProperty('--max-width',width+'px');
        }else{
          host.style.setProperty('--w',width+'px');
        }
      }

      if(mode.includes('y')){
        const height=clamp(
          sh+ev.clientY-sy,
          MIN,
          max?innerHeight:innerHeight*2
        );

        if(host.classList.contains('peeked')){
          host.style.setProperty('--peek-h',height+'px');
        }else if(max){
          host.style.setProperty('--max-height',height+'px');
        }else{
          host.style.setProperty('--h',height+'px');
        }
      }
    });
  };

  const up=()=>{
    ac.abort();
    cancelAnimationFrame(raf);
    host.classList.remove('resizing');
    saveLater();
  };

  addEventListener('pointermove',move,{signal:ac.signal});
  addEventListener('pointerup',up,{signal:ac.signal});
  addEventListener('pointercancel',up,{signal:ac.signal});
});

  }
}

/* PULL HANDLE
   UP: NORMAL → PEEKED → COLLAPSED
   DOWN: NORMAL → MAXIMIZED
         PEEKED/COLLAPSED → NORMAL
*/

function createPullHandle(win){
  const handle=document.createElement('div');
  handle.className='win-alca';

  const bar=document.createElement('div');
  bar.className='win-alca-bar';
  handle.appendChild(bar);
  win.appendChild(handle);

  let startY=0;
  let dragging=false;
  let moved=false;
  let startState='NORMAL';
  let startOffset=0;
  let deltaY=0;

  handle.addEventListener('pointerdown',e=>{
    if(e.button>0)return;

    dragging=true;
    moved=false;
    deltaY=0;

    startY=e.clientY;
    startState=getState(win);
    startOffset=Number(win.dataset.headerOffset||0);

    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  handle.addEventListener('pointermove',e=>{
    if(!dragging)return;

    deltaY=startY-e.clientY;

    if(Math.abs(deltaY)>DRAG_THRESHOLD){
      moved=true;
    }

    // Arrasto para cima: desloca o header em tempo real.
    if(deltaY>0 && (startState==='NORMAL'||startState==='MAXIMIZED')){
      setHeaderOffset(
        win,
        clamp(startOffset+deltaY,0,HEADER_H)
      );
    }

    // Feedback visual dos limiares.
    handle.classList.toggle(
      'pull-past',
      deltaY>HEADER_H+COLLAPSE_MARGIN
    );

    handle.classList.toggle(
      'pull-down',
      deltaY < -COLLAPSE_MARGIN
    );
  });

  function finish(){
    if(!dragging)return;

    dragging=false;

    handle.classList.remove('pull-past','pull-down');

    if(!moved){
      setHeaderOffset(win,startOffset);
      return;
    }

    if(deltaY>HEADER_H+COLLAPSE_MARGIN){

      if(startState==='NORMAL'){
        setState(win,'PEEKED');
      }else if(startState==='PEEKED'){
        setState(win,'COLLAPSED');
      }else if(startState==='COLLAPSED'){
        setState(win,'PEEKED');
      }else if(startState==='MAXIMIZED'){
        setState(win,'MAX_PEEKED');
      }else if(startState==='MAX_PEEKED'){
        setState(win,'MAX_COLLAPSED');
      }else if(startState==='MAX_COLLAPSED'){
        setState(win,'MAX_PEEKED');
      }

      return;
    }

    if(deltaY>COLLAPSE_MARGIN){
      // Movimento parcial: mantém o header recolhido
      // ou retorna ao ponto inicial.
      setHeaderOffset(
        win,
        clamp(startOffset+deltaY,0,HEADER_H)
      );
      saveLater();
      return;
    }

    if(deltaY < -COLLAPSE_MARGIN){

      if(
        startState==='PEEKED'||
        startState==='COLLAPSED'
      ){
        normalizeSession(win);

      }else if(startState==='NORMAL'){
        setState(win,'MAXIMIZED');

      }else if(startState==='MAXIMIZED'){
        normalizeSession(win);
      }else if(startState==='MAX_PEEKED'){
        setState(win,'MAXIMIZED');
      }else if(startState==='MAX_COLLAPSED'){
        setState(win,'MAX_PEEKED');
      }

      return;
    }

    setHeaderOffset(win,startOffset);
  }

  handle.addEventListener('pointerup',finish);
  handle.addEventListener('pointercancel',()=>{
    dragging=false;
    handle.classList.remove('pull-past','pull-down');
    setHeaderOffset(win,startOffset);
  });

  markIdle(handle);
  return handle;
}

 

/* MIN BUTTON */

function wireMinButton(win){
  const btn=$('[data-action="minimize"]',win);
  if(!btn||btn._minWired)return;
  btn._minWired=true;

  let holdTimer=null;
  let holdFired=false;

  btn.addEventListener('pointerdown',e=>{
    if(e.button>0)return;
    holdFired=false;
    btn._holdFired=false;
    clearTimeout(holdTimer);

    holdTimer=setTimeout(()=>{
      holdFired=true;
      btn._holdFired=true;
      minimizeWindow(win);
    },HOLD_DELAY);
  });

  ['pointerup','pointerleave','pointercancel'].forEach(ev=>{
    btn.addEventListener(ev,()=>clearTimeout(holdTimer));
  });

  btn.addEventListener('click',e=>{
    e.stopPropagation();
    if(holdFired||btn._holdFired){
      holdFired=false;
      btn._holdFired=false;
      return;
    }
    advanceCompact(win);
  });
}

/* IDLE */

function markIdle(el,delay=2000){
  let timer;
  const activate=()=>{
    el.classList.remove('idle');
    clearTimeout(timer);
    timer=setTimeout(()=>el.classList.add('idle'),delay);
  };
  el.addEventListener('pointerdown',activate,{passive:true});
  el.addEventListener('pointerenter',activate,{passive:true});
  el.addEventListener('pointermove',activate,{passive:true});
  activate();
}

/* ENSURE ALCA */

function ensureAlca(win){
  if(!win)return;
  const header=$('.win-hdr',win);

  if(!win[ALCA_PULL]){
    win[ALCA_PULL]=true;
    createPullHandle(win);
  }

  if(header)setHeaderOffset(win,Number(win.dataset.headerOffset||0));
}

/* TOPBAR RESIZE */

function createTopbarHandle(){
  const topbar=$('.os-topbar');
  if(!topbar||topbar[TOPBAR_NS])return;
  topbar[TOPBAR_NS]=true;

  const handle=document.createElement('div');
  handle.className='topbar-resize';
  topbar.appendChild(handle);

  const HIDDEN_H=14,MIN_H=48,MAX_H=160;
  const STORAGE='kx:topbar-h';
  const EXPANDED_STORAGE='kx:topbar-expanded-h';

  let expandedH=58;
  try{
    const savedExpanded=Number(localStorage.getItem(EXPANDED_STORAGE));
    const saved=Number(localStorage.getItem(STORAGE));

    if(savedExpanded>=MIN_H&&savedExpanded<=MAX_H)expandedH=savedExpanded;
    if(saved===HIDDEN_H){
      topbar.classList.add('topbar-hidden');
      document.documentElement.style.setProperty('--topbar-h',HIDDEN_H+'px');
    }else if(saved>=MIN_H&&saved<=MAX_H){
      expandedH=saved;
      document.documentElement.style.setProperty('--topbar-h',saved+'px');
    }
  }catch{}

  let dragging=false,pointerId=null,startY=0,startH=58,currentH=58,startHidden=false;

  const setHeight=h=>document.documentElement.style.setProperty('--topbar-h',h+'px');

  const persist=()=>{
    try{
      localStorage.setItem(STORAGE,String(Math.round(currentH)));
      localStorage.setItem(EXPANDED_STORAGE,String(Math.round(expandedH)));
    }catch{}
  };

  handle.addEventListener('pointerdown',e=>{
    if(e.button>0)return;
    dragging=true;
    pointerId=e.pointerId;
    startY=e.clientY;
    startHidden=topbar.classList.contains('topbar-hidden');
    startH=startHidden?HIDDEN_H:topbar.getBoundingClientRect().height;
    currentH=startH;
    topbar.classList.add('resizing');
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  handle.addEventListener('pointermove',e=>{
    if(!dragging||e.pointerId!==pointerId)return;
    const raw=startH+e.clientY-startY;

    if(startHidden)currentH=Math.max(HIDDEN_H,Math.min(expandedH,raw));
    else if(raw<=HIDDEN_H+14)currentH=HIDDEN_H;
    else currentH=Math.max(MIN_H,Math.min(MAX_H,raw));

    setHeight(currentH);
    topbar.classList.toggle('topbar-hidden',currentH===HIDDEN_H);
  });

  const finish=(cancelled=false)=>{
    if(!dragging)return;
    dragging=false;
    topbar.classList.remove('resizing');

    if(cancelled){
      currentH=startH;
      setHeight(startH);
      topbar.classList.toggle('topbar-hidden',startHidden);
    }else if(startHidden){
      if(currentH>HIDDEN_H+10){
        currentH=expandedH;
        topbar.classList.remove('topbar-hidden');
      }else{
        currentH=HIDDEN_H;
        topbar.classList.add('topbar-hidden');
      }
      setHeight(currentH);
    }else if(currentH===HIDDEN_H){
      topbar.classList.add('topbar-hidden');
      setHeight(HIDDEN_H);
    }else{
      currentH=Math.max(MIN_H,Math.min(MAX_H,currentH));
      expandedH=currentH;
      topbar.classList.remove('topbar-hidden');
      setHeight(currentH);
    }

    persist();
    pointerId=null;
  };

  handle.addEventListener('pointerup',()=>finish(false));
  handle.addEventListener('pointercancel',()=>finish(true));
}

/* CHROME */

function buildChrome(){
  const hdr=document.createElement('div');
  hdr.className='win-hdr';

  const ctrls=document.createElement('div');
  ctrls.className='win-controls';

  for(const [action,glyph] of [['minimize','۞'],['close','×']]){
    const b=document.createElement('button');
    b.type='button';
    b.dataset.action=action;
    b.textContent=glyph;
    b.title=action==='minimize'?'Toque: avançar estado • Segure: Dock':'Fechar';
    if(action==='close')b.style.color='red';
    ctrls.appendChild(b);
  }

  const nav=document.createElement('div');
  nav.className='win-navrow';

  const input=document.createElement('input');
  input.className='win-urlbar';
  input.type='text';
  input.spellcheck=false;
  input.autocomplete='off';

  const go=document.createElement('button');
  go.className='win-go-btn';
  go.type='button';
  go.textContent='Go';

  nav.append(input,go);
  hdr.append(ctrls,nav);
  return hdr;
}

/* WIRING */

function wireSession(win){
  if(!win||win[NS])return;
  win[NS]=true;

  if(!win.id)win.id='session-'+crypto.randomUUID();

  ensureHandles(win);
  ensureAlca(win);
  wireMinButton(win);

  win.addEventListener('pointerdown',()=>bringToFront(win));

  const header=$('.win-hdr',win);

  if(header){
    let holdTimer=null,holdFired=false,downX=0,downY=0;

    header.addEventListener('pointerdown',e=>{
      if(e.target.closest('button,input'))return;
      holdFired=false;
      downX=e.clientX;
      downY=e.clientY;
      clearTimeout(holdTimer);

      holdTimer=setTimeout(()=>{
        holdFired=true;
        advanceCompact(win);
      },HOLD_DELAY);
    });

    header.addEventListener('pointermove',e=>{
      if(!holdTimer||holdFired)return;
      if(Math.abs(e.clientX-downX)>10||Math.abs(e.clientY-downY)>10){
        clearTimeout(holdTimer);
        holdTimer=null;
      }
    });

    header.addEventListener('pointerup',()=>{
      clearTimeout(holdTimer);
      holdTimer=null;
    });
    header.addEventListener('pointercancel',()=>{
      clearTimeout(holdTimer);
      holdTimer=null;
    });

    header.addEventListener('click',e=>{
      if(e.target.closest('button,input'))return;
      if(holdFired){holdFired=false;return;}

      if(timers.has(win.id)){
        clearTimeout(timers.get(win.id));
        timers.delete(win.id);
        maximizeWindow(win);
      }else{
        timers.set(win.id,setTimeout(()=>{
          timers.delete(win.id);
        },250));
      }
    });
  }

  win.addEventListener('click',e=>{
    if(win.querySelector('.win-hdr'))return;
    if(!win.classList.contains('collapsed'))return;
    if(e.target.closest('button,.win-alca,.resize-handle'))return;
    setState(win,'NORMAL');
  });

  $('.win-controls',win)?.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.dataset.action==='minimize')return;
    e.stopPropagation();
    if(btn.dataset.action==='close')closeWindow(win);
  });

  const actions={
    maximize:()=>maximizeWindow(win),
    collapse:()=>setState(win,getState(win).startsWith('MAX')?'MAX_COLLAPSED':'COLLAPSED'),
    expand:()=>setState(win,getState(win).startsWith('MAX')?'MAXIMIZED':'NORMAL')
  };
  win.addEventListener('click',e=>{
    actions[e.target.closest('[data-action]')?.dataset.action]?.();
  });
  $('.win-frame',win)?.addEventListener('load',e=>{
    if(Number(win.style.zIndex)===zCounter)showActive(win);
    const mode=document.body.dataset.mode;
    e.target.contentWindow?.postMessage({type:'KOB_THEME_CHANGE',theme:mode,mode},'*');
  });

  const input=$('.win-urlbar',win);
  $('.win-go-btn',win)?.addEventListener('click',()=>setFrameUrl(win,input?.value));
  input?.addEventListener('keydown',e=>{
    if(e.key==='Enter')setFrameUrl(win,input.value);
  });
}

/* ADOPT */

function adopt(frame){
  if(!frame||frame.tagName!=='IFRAME'||frame[NS])return null;

  const existing=frame.closest('.session-window');
  if(existing){
    frame[NS]=true;
    wireSession(existing);
    return existing;
  }

  const win=document.createElement('section');
  win.className='session-window peeked';
  win.id='session-'+crypto.randomUUID();
  win.dataset.dynamic='1';

  win.appendChild(buildChrome());
  frame.replaceWith(win);
  frame.classList.add('win-frame');
  if(!frame.dataset.runtime)frame.dataset.runtime='nav';

  win.appendChild(frame);
  frame[NS]=true;
  $('.win-urlbar',win).value=frame.src;

  stackWrap.appendChild(win);
  wireSession(win);
  bringToFront(win);
  saveLater();
  return win;
}

/* CREATE */

function createSessionWindow(src=DEFAULT_SRC,target=null){
  const frame=document.createElement('iframe');
  frame.className='win-frame';
  frame.dataset.runtime='nav';
  frame.name=target||DEFAULT_TARGET||('iFSw-'+crypto.randomUUID().slice(0,8));
  frame.src=src;
  frame.setAttribute('allow','fullscreen; accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture');

  const win=document.createElement('section');
  win.className='session-window peeked';
  win.id='session-'+crypto.randomUUID();
  win.dataset.dynamic='1';
  win.appendChild(buildChrome());

  $('.win-urlbar',win).value=src;
  win.appendChild(frame);
  stackWrap.appendChild(win);

  wireSession(win);
  bringToFront(win);
  win.scrollIntoView({block:'start'});
  saveLater();
  return win.id;
}

/* CLIPBOARD */

function toUrl(s){
  if(/^https?:\/\//i.test(s))return s;
  if(/^[\w-]+(\.[\w-]+)+([\/?#].*)?$/.test(s))return 'https://'+s;
  return 'https://www.google.com/search?q='+encodeURIComponent(s);
}

let pasteTargetInput=null;

const kobBtn=$('#openKobBtn');
let downAt=0;
kobBtn.addEventListener('pointerdown',()=>{
  downAt=performance.now();
  pasteTargetInput=document.activeElement?.matches?.('.win-urlbar')
    ?document.activeElement:null;
});

async function pasteLink(){
  let text;
  try{text=await navigator.clipboard.readText()}
  catch(e){
    console.warn('[KxTsK] clipboard.readText falhou',e);
    text=prompt('Cole a URL do link:');
  }

  text=String(text||'').trim();
  if(!text)return;

  const url=toUrl(text);
  if(pasteTargetInput&&document.contains(pasteTargetInput)){
    pasteTargetInput.value=url;
    const win=pasteTargetInput.closest('.session-window');
    if(win)setFrameUrl(win,url);
    pasteTargetInput.focus();
  }else createSessionWindow(url);

  pasteTargetInput=null;
}

kobBtn.addEventListener('contextmenu',e=>e.preventDefault());
/* cola no click (ao soltar): o navegador exige gesto para ler o clipboard */
kobBtn.addEventListener('click',()=>{
  const held=downAt&&performance.now()-downAt>=HOLD_DELAY;
  downAt=0;
  held?pasteLink():openWorkspace();
});

/* ---------- WORKSPACE ---------- */
/* edite aqui; url vazia é pedida no primeiro toque e fica salva */
const WORKSPACE=[
  ['Infodose','https://www.infodose.com.br'],
  ['Splash','https://www.infodose.com.br/splash'],
  ['KODUX','https://kodux78k.github.io'],
  ['Espaço da Mente','']
];

function openWorkspace(){
  const win=document.getElementById(createSessionWindow('about:blank'));
  win.classList.remove('peeked');
  $('.win-urlbar',win).value='';
  const ws=document.createElement('div');
  ws.className='win-ws';
  for(const [name,url] of WORKSPACE){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=name;
    b.addEventListener('click',()=>{
      const key='kx:ws:'+name;
      let go=url;
      try{ go=go||localStorage.getItem(key)||''; }catch{}
      if(!go){
        go=prompt('URL de '+name+':')||'';
        try{ if(go)localStorage.setItem(key,go); }catch{}
      }
      setFrameUrl(win,go);
    });
    ws.appendChild(b);
  }
  win.appendChild(ws);
  showActive(win);
}

/* TEMA — contrato Dual Global (dono: DualTheme) */
const MODES=['night','day','sunset'];
const KEYS=['di_themeMode','dual-theme'];
const normalize=v=>MODES.includes(v)?v:v==='dark'?'night':v==='light'?'day':null;

/* local: só o iFSw. global: DualTheme (todos). */
const LOCAL_KEY='ifsw.theme.local';
const themeEl=$('#theme-dot')||$('.os-brand');
let local=null;
try{local=normalize(localStorage.getItem(LOCAL_KEY))}catch{}
const shown=()=>local||document.body.dataset.mode||'night';

function paint(){
  const light=shown()==='day';
  document.body.dataset.theme=light?'light':'dark';
  document.documentElement.style.colorScheme=light?'light':'dark';
  $('#themeColor').content=light?'#ffffff':'#0f0f15';
  themeEl.classList.toggle('is-local',!!local);
}

function setLocal(mode){
  local=mode;
  try{mode?localStorage.setItem(LOCAL_KEY,mode):localStorage.removeItem(LOCAL_KEY)}catch{}
  paint();
}

function applyTheme(mode){
  mode=normalize(mode);
  if(!mode)return;
  document.documentElement.dataset.theme=mode;
  document.body.dataset.mode=mode;
  paint();
  $$('.win-frame').forEach(f=>f.contentWindow?.postMessage({type:'KOB_THEME_CHANGE',theme:mode,mode},'*'));
}

/* dono: parent same-origin > já carregado > local */
let owner=null,host=window;
try{if(parent!==window&&parent.DualTheme){owner=parent.DualTheme;host=parent}}catch{}
owner=owner||window.DualTheme;

if(!owner){
  const read=()=>{
    for(const k of KEYS){
      try{const m=normalize(localStorage.getItem(k));if(m)return m}catch{}
    }
    return null;
  };
  let current=read()||(matchMedia('(prefers-color-scheme:light)').matches?'day':'night');
  owner=window.DualTheme={
    modes:MODES,
    get:()=>current,
    set(v){
      const m=normalize(v);
      if(!m||m===current)return current;
      current=m;
      KEYS.forEach(k=>{try{localStorage.setItem(k,m)}catch{}});
      dispatchEvent(new CustomEvent('dual:theme-change',{detail:{theme:m,mode:m}}));
      return m;
    },
    toggle(){return this.set(MODES[(MODES.indexOf(current)+1)%MODES.length])}
  };
  addEventListener('storage',e=>{if(KEYS.includes(e.key))owner.set(e.newValue)});
}

const onTheme=e=>applyTheme(e.detail?.theme||e.detail?.mode);
host.addEventListener('dual:theme-change',onTheme);
addEventListener('pagehide',()=>host.removeEventListener('dual:theme-change',onTheme));
addEventListener('pageshow',()=>{
  host.addEventListener('dual:theme-change',onTheme);
  applyTheme(owner.get());
});
applyTheme(owner.get());

/* toque: tema só daqui • segurar 650ms: tema global */
const flip=()=>shown()==='day'?'night':'day';
function setGlobal(){
  const next=flip();
  setLocal(null);
  owner.set(next);
  applyTheme(owner.get());
}
let themeTimer=0,themeHeld=false,tx=0,ty=0;
const endHold=()=>clearTimeout(themeTimer);
themeEl.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  themeHeld=false;tx=e.clientX;ty=e.clientY;
  endHold();
  themeTimer=setTimeout(()=>{themeHeld=true;setGlobal()},650);
});
themeEl.addEventListener('pointermove',e=>{
  if(Math.hypot(e.clientX-tx,e.clientY-ty)>12)endHold();
});
['pointerup','pointerleave','pointercancel'].forEach(t=>themeEl.addEventListener(t,endHold));
themeEl.addEventListener('contextmenu',e=>e.preventDefault());
themeEl.addEventListener('click',e=>{
  if(themeHeld){themeHeld=false;return}
  e.shiftKey?setGlobal():setLocal(flip());
});

/* mensagens dos iframes (ou do parent) */
addEventListener('message',e=>{
  const d=e.data;
  if(d?.type!=='KOB_SET_THEME'&&d?.type!=='KOB_THEME_CHANGE')return;
  if(e.source!==parent&&!$$('.win-frame').some(f=>f.contentWindow===e.source))return;
  owner.set(d.theme||d.mode||d.detail?.theme);
});

$('#openLogsBtn').addEventListener('click',()=>{
  console.table($$('.session-window').map(w=>({
    id:w.id,
    src:$('.win-frame',w)?.src,
    name:$('.win-frame',w)?.name,
    state:getState(w),
    theme:document.body.dataset.mode,
    width:Math.round(w.getBoundingClientRect().width),
    height:Math.round(w.getBoundingClientRect().height)
  })));
});

/* INIT */

$$('.session-window').forEach(win=>{
  wireSession(win);
  bringToFront(win);
});

$$('iframe').forEach(adopt);
restoreStates();
createTopbarHandle();

/* OBSERVER */

const obs=new MutationObserver(muts=>{
  for(const m of muts){
    for(const n of m.addedNodes){
      if(n.nodeType!==1)continue;
      if(n.tagName==='IFRAME')adopt(n);
      else n.querySelectorAll?.('iframe').forEach(adopt);

      if(n.matches?.('.session-window'))wireSession(n);
      else n.querySelectorAll?.('.session-window').forEach(wireSession);

      if(n.matches?.('.win-hdr')){
        const win=n.closest('.session-window');
        if(win)ensureAlca(win);
      }
    }
  }
});

obs.observe(document.documentElement,{childList:true,subtree:true});

/* TOPBAR */



addEventListener('resize',()=>{
  $$('.session-window.maximized').forEach(w=>{
    w.style.setProperty('--max-width',innerWidth+'px');
    w.style.setProperty('--max-height',innerHeight+'px');
  });
});

/* API */

window.KxTsK={
  setTheme:m=>owner.set(m),
  adopt,
  createSessionWindow,
  maximizeWindow,
  minimizeWindow,
  normalizeSession,
  toggleCollapse,
  togglePeek,
  closeWindow,
  setFrameUrl,
  saveStates,
  restoreStates,
  getState,
  setState,
  targets:{
    list:()=>$$('.win-frame[name]').map(f=>({
      name:f.name,src:f.src,
      sessionId:f.closest('.session-window')?.id||null,
      isDefault:f.name===DEFAULT_TARGET
    })),
    setDefault:name=>{DEFAULT_TARGET=name||null},
    getDefault:()=>DEFAULT_TARGET,
    navigate:(url,name)=>{
      const frame=document.querySelector(`iframe[name="${CSS.escape(name)}"]`);
      if(!frame)return false;
      frame.src=url;
      const win=frame.closest('.session-window');
      const input=$('.win-urlbar',win);
      if(input)input.value=url;
      saveLater();
      return true;
    }
  },
  open:(src,target)=>createSessionWindow(src,target),
  NS,
  MIN,
  get zCounter(){return zCounter}
};

window.createSessionWindow=createSessionWindow;
console.info('[KxTsK] ready');

})();
