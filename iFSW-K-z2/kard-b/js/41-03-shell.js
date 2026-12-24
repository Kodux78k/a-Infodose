

/* iFSw Δ7 · 03-shell */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["03-shellReady"]) return;
  C["03-shellReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const touchSession=(...args)=>C.touchSession(...args);
  const syncGlobalHeader=(...args)=>C.syncGlobalHeader(...args);
  Object.assign(C,{syncShell,bringToFront});
  function syncShell() {
    const maximized = !!document.querySelector('.session-window.maximized:not(.minimized):not(.collapsed):not(.peeked):not(.tab-switcher-overlay)');
    document.body.classList.toggle('has-maximized', maximized);
    document.body.classList.toggle('has-maximized-layer', !!document.querySelector('#stackWrap > .session-window.maximized:not(.minimized)'));
    document.body.classList.toggle('ui-immersive', maximized);
  }

  function bringToFront(win) {
    if (!win) return;
    const idx = zStack.indexOf(win);
    if (idx !== -1) zStack.splice(idx, 1);
    zStack.push(win);
    zStack.forEach((item, i) => {
      if (!item.classList.contains('maximized')) {
        item.style.zIndex = String(1000 + i * 10);
      }
    });
    state.activeWindow = win;
    global.__lastActiveSessionId = win.id;
    touchSession(win.id);
    syncGlobalHeader();
  }

})(window);


