

/* iFSw Δ7 · 06-resize */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["06-resizeReady"]) return;
  C["06-resizeReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const syncShell=(...args)=>C.syncShell(...args);
  const bringToFront=(...args)=>C.bringToFront(...args);
  const cleanGeometry=(...args)=>C.cleanGeometry(...args);
  const updateTiny=(...args)=>C.updateTiny(...args);
  const setDocked=(...args)=>C.setDocked(...args);
  const setMaximized=(...args)=>C.setMaximized(...args);
  const resizeAction=(...args)=>C.resizeAction(...args);
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  Object.assign(C,{makeResizeHandles,bindResize});

  function makeResizeHandles(win) {
    if(win.dataset.resizeReady==='1') return;
    win.dataset.resizeReady='1';
    const handle=document.createElement('div');
    handle.className='resize-handle resize-corner'; handle.tabIndex=0;
    handle.setAttribute('role','button');
    handle.setAttribute('aria-label','Redimensionar; toque para voltar ao stack; dois toques para maximizar');
    handle.title='Arraste para redimensionar · toque para voltar · dois toques para maximizar';
    win.append(handle); bindResize(win,handle);
  }
  function bindResize(win,handle) {
    let gesture=null,lastTap=0,ignoreTapUntil=0;
    function finish(e,cancel=false) {
      if(!gesture || (e && e.pointerId!==gesture.id)) return;
      const g=gesture; gesture=null;
      window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',cancelPointer);
      try { if(handle.hasPointerCapture(g.id)) handle.releasePointerCapture(g.id); } catch (_) {}
      win.classList.remove('resizing');
      if(!cancel && !g.moved) {
        const now=performance.now();
        if(isMaximized(win)) {setDocked(win,'handle-tap');lastTap=0;ignoreTapUntil=now+350;}
        else if(now>=ignoreTapUntil) {if(lastTap && now-lastTap<350){lastTap=0;setMaximized(win,'handle-double');}else lastTap=now;}
      } else lastTap=0;
      updateTiny(win); syncShell(); scheduleSave();
    }
    function move(e) {
      const g=gesture; if(!g || e.pointerId!==g.id) return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      if(!g.moved && Math.hypot(dx,dy)<6) return;
      e.preventDefault();
      if(!g.moved) {
        g.moved=true; lastTap=0;
        if(isMaximized(win)) setDocked(win,'handle-drag');
        win.classList.remove('collapsed','peeked');
        win.classList.add('resizing');
        cleanGeometry(win);
        const rect=win.getBoundingClientRect();
        g.w=Math.min(g.w,stackWrap.clientWidth||window.innerWidth);
        // usa a dimensão visual de partida, limitada ao stack.
        if(!Number.isFinite(g.h)) g.h=rect.height;
      }
      const maxW=stackWrap.clientWidth||window.innerWidth;
      const w=Math.max(0,Math.min(maxW,g.w+dx)),h=Math.max(0,Math.min(Math.max(window.innerHeight,g.h),g.h+dy));
      // A bolinha ocupa 44px: snap permite alcançar zero mesmo sem sair da tela.
      win.style.width=(w<=24?0:w)+'px';
      win.style.height=(h<=24?0:h)+'px';
      updateTiny(win);
    }
    const up=e=>finish(e),cancelPointer=e=>finish(e,true);
    handle.addEventListener('pointerdown',e=>{
      if(gesture || !e.isPrimary || e.button!==0 || win.classList.contains('minimized')) return;
      e.preventDefault(); e.stopPropagation();
      bringToFront(win);
      const r=win.getBoundingClientRect();
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,h:r.height,moved:false};
      // bloqueia maximize durante o gesto; a transição ocorre só após movimento ou toque confirmado.
      win.classList.add('resizing');
      try {handle.setPointerCapture(e.pointerId);}catch(_){}
      window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancelPointer);
    },{passive:false});
    handle.addEventListener('lostpointercapture',e=>finish(e,true));
    handle.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
    handle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();resizeAction(win,true,'handle-keyboard');}});
  }

})(window);


