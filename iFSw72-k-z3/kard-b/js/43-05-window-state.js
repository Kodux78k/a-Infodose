

/* iFSw Δ7 · 05-window-state */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["05-window-stateReady"]) return;
  C["05-window-stateReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const isPlaying=(...args)=>C.isPlaying(...args);
  const setSessionState=(...args)=>C.setSessionState(...args);
  const getSessionState=(...args)=>C.getSessionState(...args);
  const touchSession=(...args)=>C.touchSession(...args);
  const suspendSession=(...args)=>C.suspendSession(...args);
  const restoreSession=(...args)=>C.restoreSession(...args);
  const syncShell=(...args)=>C.syncShell(...args);
  const bringToFront=(...args)=>C.bringToFront(...args);
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  Object.assign(C,{toggleCollapse,togglePeek,toggleIdleManual,cleanGeometry,geometryOf,restoreGeometry,updateTiny,modeOf,syncMode,exitNative,setDocked,setMaximized,maximizeWindow,addDockBubble,minimizeWindow,restoreWindow,normalizeWindow,resizeAction});
  function toggleCollapse(id) {
    const win = getWin(id); if (!win || win.classList.contains('resizing') || win.classList.contains('minimized')) return;
    win.classList.toggle('collapsed');
    win.classList.remove('peeked');
    if (!win.classList.contains('collapsed') && win.dataset.suspended === 'true') restoreSession(id);
    bringToFront(win);
    syncMode(win,modeOf(win),'collapse-peek');
  }

  function togglePeek(id) {
    const win = getWin(id); if (!win || win.classList.contains('resizing') || win.classList.contains('minimized')) return;
    win.classList.toggle('peeked');
    if (win.classList.contains('peeked')) {
      win.classList.remove('collapsed');
      if (win.dataset.suspended === 'true') restoreSession(id);
    }
    bringToFront(win);
    syncMode(win,modeOf(win),'collapse-peek');
  }

  function toggleIdleManual(id) {
    const win = getWin(id);
    if (!win) return;
    const current = getSessionState(id);
    if (current === SessionState.SUSPENDED || win.dataset.suspended === 'true') {
      restoreSession(id);
      bringToFront(win);
    } else if (current === SessionState.IDLE) {
      touchSession(id);
      setSessionState(id, SessionState.ACTIVE);
    } else if (!isPlaying(id)) {
      setSessionState(id, SessionState.IDLE);
    }
  }


  const geometryKeys = ['width','height'];
  const staleKeys = ['position','inset','top','left','right','bottom','maxWidth','maxHeight','minWidth','minHeight','opacity','pointerEvents','overflow','transform'];
  function cleanGeometry(win) {
    staleKeys.forEach(k => win.style[k] = '');
  }
  function geometryOf(win) {
    return Object.fromEntries(geometryKeys.filter(k => win.style[k]).map(k => [k,win.style[k]]));
  }
  function restoreGeometry(win) {
    cleanGeometry(win);
    let g = {};
    try { g = JSON.parse(win.dataset.restoreGeometry || '{}') || {}; } catch (_) {}
    geometryKeys.forEach(k => { win.style[k] = /^\d+(?:\.\d+)?px$|^\d+(?:\.\d+)?%$/.test(g[k] || '') ? g[k] : ''; });
  }
  function updateTiny(win) {
    const tiny = k => /^\d+(?:\.\d+)?px$/.test(win.style[k]) && parseFloat(win.style[k]) < 44;
    const docked = !isMaximized(win) && !win.classList.contains('minimized');
    win.classList.toggle('tiny-x', docked && tiny('width'));
    win.classList.toggle('tiny-y', docked && tiny('height') && !win.classList.contains('collapsed') && !win.classList.contains('peeked'));
  }
  function modeOf(win) {
    return win?.dataset.mode || (isMaximized(win) ? 'maximized' : 'docked');
  }
  function syncMode(win, previous, source) {
    const mode = modeOf(win);
    const minimized = win.classList.contains('minimized');
    win.dataset.mode = mode;
    win.dataset.stateVersion = '3';
    win.classList.toggle('mode-docked', mode === 'docked');
    win.classList.toggle('mode-maximized', !minimized && mode === 'maximized');
    win.classList.toggle('mode-fullscreen', !minimized && mode === 'fullscreen');
    win.classList.toggle('maximized', !minimized && mode !== 'docked');
    win.classList.toggle('is-minimized', minimized);
    updateTiny(win);
    const button = win.querySelector('[data-action="maximize"]');
    if(button) {
      button.setAttribute('aria-pressed', String(!minimized && mode !== 'docked'));
      button.title = mode === 'docked' ? 'Maximizar' : (win.classList.contains('collapsed')||win.classList.contains('peeked')) ? 'Expandir janela' : 'Voltar ao stack';
      button.setAttribute('aria-label', button.title);
    }
    syncShell(); scheduleSave();
    global.dispatchEvent(new CustomEvent('session:mode-change',{detail:{id:win.id,mode,previousMode:previous||mode,minimized,restoreMode:win.dataset.restoreMode||null,source}}));
  }
  function exitNative(win) {
    if(document.fullscreenElement === win) {
      try { document.exitFullscreen?.().catch(()=>{}); } catch (_) {}
    }
  }
  function setDocked(win, source='api') {
    if(!win || win.classList.contains('minimized')) return;
    const previous = modeOf(win);
    win.dataset.mode = 'docked';
    win.dataset.restoreMode = 'docked';
    win.classList.add('returning-stack');
    win.classList.remove('maximized','mode-maximized','mode-fullscreen','collapsed','peeked','header-hidden');
    // Não move o iframe no DOM: evita reload e mantém a ordem do stack.
    cleanGeometry(win);
    exitNative(win);
    bringToFront(win);
    syncMode(win,previous,source);
    void win.offsetWidth;
    win.classList.remove('returning-stack');
  }
  function setMaximized(win, source='api') {
    if(!win || win.classList.contains('resizing')) return;
    if(win.classList.contains('minimized')) restoreWindow(win.id);
    const previous = modeOf(win);
    // Só uma sessão maximizada por vez; mantém as demais no fluxo.
    $$(SESSION_SEL).filter(w=>w!==win && isMaximized(w)).forEach(w=>setDocked(w,'focus'));
    cleanGeometry(win);
    win.classList.remove('collapsed','peeked','header-hidden');
    win.dataset.mode = 'maximized'; win.dataset.restoreMode = 'maximized';
    if(win.dataset.suspended === 'true') restoreSession(win.id);
    syncMode(win,previous,source);
    bringToFront(win);
    // API nativa apenas se a maximização CSS não estiver disponível.
    if(getComputedStyle(win).position !== 'fixed' && win.requestFullscreen && !document.fullscreenElement) {
      try { Promise.resolve(win.requestFullscreen()).catch(()=>{}); } catch (_) {}
    }
  }
  function maximizeWindow(id) {
    const win = getWin(id);
    if(!win || win.classList.contains('resizing')) return;
    if(win.classList.contains('minimized')) return restoreWindow(id);
    if(isMaximized(win) && (win.classList.contains('collapsed') || win.classList.contains('peeked'))) return setMaximized(win,'control-expand');
    return isMaximized(win) ? setDocked(win,'control') : setMaximized(win,'control');
  }
  function addDockBubble(id,{audio=false}={}) {
    if(!dock) return;
    document.getElementById('dock-'+id)?.remove();
    const bubble = document.createElement('button');
    bubble.type='button'; bubble.className='dock-bubble'+(audio?' audio-dot':'');
    bubble.id='dock-'+id; bubble.textContent=audio?'♫':'۞';
    bubble.title=audio?'Restaurar janela (áudio ativo)':'Restaurar janela';
    bubble.setAttribute('aria-label',bubble.title);
    bubble.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();restoreWindow(id);});
    dock.appendChild(bubble);
  }
  function minimizeWindow(id) {
    const win=getWin(id);
    if(!win || win.classList.contains('minimized') || win.classList.contains('resizing')) return;
    clearTimeout(timers.get(id)); timers.delete(id);
    const previous=modeOf(win);
    win.dataset.restoreMode=previous==='fullscreen'?'maximized':previous;
    win.dataset.restoreGeometry=JSON.stringify(geometryOf(win));
    win.dataset.mode=win.dataset.restoreMode;
    const audio=isPlaying(id);
    win.classList.remove('collapsed','peeked','header-hidden');
    win.classList.add('minimized'); win.classList.toggle('audio-minimized',audio);
    syncMode(win,previous,'minimize'); exitNative(win);
    // Preserva o comportamento original: suspensão sem áudio; áudio continua.
    if(!audio) suspendSession(id);
    addDockBubble(id,{audio});
    global.dispatchEvent(new CustomEvent('session:minimized',{detail:{id,restoreMode:win.dataset.restoreMode}}));
  }
  function restoreWindow(id) {
    const win=getWin(id); if(!win || !win.classList.contains('minimized')) return;
    const mode=win.dataset.restoreMode==='maximized'||win.dataset.restoreMode==='fullscreen'?'maximized':'docked';
    restoreGeometry(win); delete win.dataset.restoreGeometry;
    win.classList.remove('minimized','is-minimized','audio-minimized','collapsed','peeked');
    document.getElementById('dock-'+id)?.remove();
    win.dataset.mode='docked'; syncMode(win,'minimized','restore');
    if(win.dataset.suspended==='true') restoreSession(id);
    if(mode==='maximized') setMaximized(win,'restore'); else setDocked(win,'restore');
    global.dispatchEvent(new CustomEvent('session:restored',{detail:{id,mode}}));
  }
  function normalizeWindow(win) {
    const minimized=win.classList.contains('minimized');
    const mode=minimized ? (win.dataset.restoreMode==='maximized'||win.dataset.restoreMode==='fullscreen'?'maximized':'docked') : isMaximized(win)?'maximized':'docked';
    // Migração de snapshots antigos com position:fixed e medidas de dock 1px.
    if(minimized && win.dataset.restoreGeometry) restoreGeometry(win);
    else if(minimized && win.style.position==='absolute') {win.style.width='';win.style.height='';}
    cleanGeometry(win);
    win.dataset.mode=mode; win.dataset.restoreMode=mode;
    if(!minimized && mode==='maximized') $$(SESSION_SEL).filter(w=>w!==win && isMaximized(w)).forEach(w=>setDocked(w,'restore-focus'));
    syncMode(win,mode,'normalize');
  }
  function resizeAction(win,isDouble,source='handle') {
    if(!win || win.classList.contains('minimized') || win.classList.contains('resizing')) return;
    if(isMaximized(win)) setDocked(win,source);
    else if(isDouble) setMaximized(win,source);
  }
  document.addEventListener('fullscreenchange',()=>{
    $$(SESSION_SEL).forEach(win=>{
      if(document.fullscreenElement===win && isMaximized(win) && !win.classList.contains('minimized')) {const prev=modeOf(win);win.dataset.mode='fullscreen';syncMode(win,prev,'fullscreenchange');}
      else if(modeOf(win)==='fullscreen') {win.dataset.mode='maximized';syncMode(win,'fullscreen','fullscreenchange');}
    });
  });
  global.SessionWindowV2={getState(id){const w=getWin(id);return w?{id,mode:modeOf(w),minimized:w.classList.contains('minimized'),restoreMode:w.dataset.restoreMode||null}:null;},minimizeWindow,restoreWindow,resizeAction};

})(window);


