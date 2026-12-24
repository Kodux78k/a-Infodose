

/* iFSw Δ7 · 02-lifecycle */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["02-lifecycleReady"]) return;
  C["02-lifecycleReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const setAudio=(...args)=>C.setAudio(...args);
  const isPlaying=(...args)=>C.isPlaying(...args);
  const getActiveTab=(...args)=>C.getActiveTab(...args);
  const destroySession=(...args)=>C.destroySession(...args);
  const bindFrame=(...args)=>C.bindFrame(...args);
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  Object.assign(C,{currentLimits,countByStates,setSessionState,getSessionState,touchSession,leastRecentlyActiveSession,enforceActiveBudget,setTier,suspendSession,restoreSession});
  function currentLimits() {
    return TIER_LIMITS[state.currentTier] || TIER_LIMITS[Tier.FREE];
  }

  function countByStates(...states) {
    let n = 0;
    sessionMeta.forEach(meta => {
      if (states.includes(meta.state)) n++;
    });
    return n;
  }

  function setSessionState(id, state) {
    const win = getWin(id);
    const meta = sessionMeta.get(id) || { createdAt: Date.now() };
    meta.state = state;
    if (state === SessionState.ACTIVE || state === SessionState.LOADING) {
      meta.lastActive = Date.now();
    }
    if (state === SessionState.CLOSED) {
      sessionMeta.delete(id);
    } else {
      sessionMeta.set(id, meta);
    }
    if (win) {
      win.dataset.state = state;
      win.classList.remove(
        'state-created', 'state-loading', 'state-active',
        'state-idle', 'state-suspended', 'state-closed'
      );
      win.classList.add('state-' + state);
    }
    window.dispatchEvent(new CustomEvent('session:state-change', { detail: { id, state } }));
    scheduleSave();
  }

  function getSessionState(id) {
    return sessionMeta.get(id)?.state || null;
  }

  function touchSession(id) {
    const meta = sessionMeta.get(id);
    if (!meta) return;
    meta.lastActive = Date.now();
    const win=getWin(id);if(win){win.style.setProperty('--session-hue','157');win.style.setProperty('--session-sat','88%');}
    if (meta.state === SessionState.IDLE) {
      setSessionState(id, SessionState.ACTIVE);
    }
  }

  function leastRecentlyActiveSession(excludeId) {
    let oldestId = null;
    let oldestTime = Infinity;
    sessionMeta.forEach((meta, id) => {
      if (id === excludeId || isPlaying(id)) return;
      const win = getWin(id);
      if (win && isMaximized(win)) return;
      if (![SessionState.ACTIVE, SessionState.IDLE, SessionState.LOADING].includes(meta.state)) return;
      const t = meta.lastActive || 0;
      if (t < oldestTime) {
        oldestTime = t;
        oldestId = id;
      }
    });
    return oldestId;
  }

  function enforceActiveBudget(excludeId) {
    const limits = currentLimits();
    let guard = 0;
    while (
      countByStates(SessionState.ACTIVE, SessionState.LOADING, SessionState.IDLE) >= limits.maxActive &&
      guard++ < 50
    ) {
      const victim = leastRecentlyActiveSession(excludeId);
      if (!victim) break;
      suspendSession(victim);
    }
  }

  function setTier(tier) {
    if (!TIER_LIMITS[tier]) return;
    state.currentTier = tier;
    enforceActiveBudget();
  }

  function suspendSession(id, manual = false) {
    if (manual) setAudio(id, false, "manual");
    if (!manual && isPlaying(id)) return;
    const win = getWin(id);
    if (!win || win.dataset.suspended==='true') return;
    const frame = win.querySelector('.win-frame');
    if (!frame) {
      win.dataset.suspended='true';win.classList.add('suspended');
      setSessionState(id, SessionState.SUSPENDED);
      return;
    }
    let snapshot = C.frameBridge.source(frame) ?? (frame.hasAttribute('srcdoc') ? frame.srcdoc : null);
    try {
      const doc = frame.hasAttribute("srcdoc") ? frame.contentDocument : null;
      if (doc) snapshot = doc.documentElement.outerHTML;
    } catch (_) {}
    const active = getActiveTab(win);
    const localDocument = active?.url?.startsWith('data:text/html;charset=utf-8,');
    sessionStore.set(id, localDocument ? {url:active.url,snapshot:null} : { url: snapshot !== null ? null : frame.src, snapshot });
    C.frameBridge.clear(frame); frame.remove();
    win.dataset.suspended = 'true';
    win.classList.add('suspended');
    setSessionState(id, SessionState.SUSPENDED);
    if (!suspendedQueue.includes(id)) suspendedQueue.push(id);
    // Suspensão não fecha nem descarta sessões com documentos.
  }

  function restoreSession(id) {
    const win = getWin(id);
    if (!win) return;
    const data = sessionStore.get(id);
    if (win.querySelector('.win-frame')) {
      win.dataset.suspended = 'false';
      win.classList.remove('suspended');
      setSessionState(id, SessionState.ACTIVE);
      return;
    }
    enforceActiveBudget(id);
    const saved = data || {url:getActiveTab(win)?.url};
    setSessionState(id, SessionState.LOADING);
    const frame = document.createElement('iframe');
    frame.className = 'win-frame';
    frame.dataset.runtime = 'nav';
    if (saved.snapshot != null && !saved.url) { C.frameBridge.mount(frame,saved.snapshot); }
    else {const active=getActiveTab(win);const url=saved.url||active?.url||'https://www.infodose.com.br/splash';C.mountTab(frame,active?.url===url?active:{url});}
    bindFrame(win,frame);
    win.appendChild(frame);
    win.dataset.suspended = 'false';
    win.classList.remove('suspended');
    sessionStore.delete(id);
    const idx = suspendedQueue.indexOf(id);
    if (idx !== -1) suspendedQueue.splice(idx, 1);
  }

  function updateTimers(){
    const now=Date.now();
    sessionMeta.forEach((meta,id)=>{
      const win=getWin(id);if(!win)return;
      const protectedSession=(global.KOBLLUX?.state?.reading&&global.KOBLLUX?.readingSessionId?.()===id)||isMaximized(win)||isPlaying(id)||(global.__parentSpeaking&&global.__lastActiveSessionId===id);
      if(protectedSession && [SessionState.ACTIVE,SessionState.IDLE].includes(meta.state))touchSession(id);
      const elapsed=Math.max(0,now-(meta.lastActive||now));
      const progress=protectedSession?0:Math.min(1,elapsed/SUSPEND_AFTER_IDLE_MS);
      win.style.setProperty('--session-hue',String(157-112*progress));
      win.style.setProperty('--session-sat',String(88-43*progress)+'%');
      if(protectedSession)return;
      if(meta.state===SessionState.ACTIVE&&elapsed>=IDLE_AFTER_MS)setSessionState(id,SessionState.IDLE);
      else if(meta.state===SessionState.IDLE&&elapsed>=SUSPEND_AFTER_IDLE_MS)suspendSession(id);
    });
  }
  setInterval(updateTimers,1000);

  global.SessionLifecycle = {
    States: SessionState,
    Tiers: Tier,
    getState: getSessionState,
    listSessions() {
      return [...sessionMeta.entries()].map(([id, meta]) => ({ id, ...meta }));
    },
    setTier,
    getTier: () => state.currentTier,
    touch: touchSession,
    suspend: suspendSession,
    restore: restoreSession,
    close: destroySession,
    limits: () => currentLimits()
  };

})(window);


