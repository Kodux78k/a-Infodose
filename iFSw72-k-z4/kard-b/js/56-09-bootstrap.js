

/* iFSw Δ7 · 09-bootstrap */
(async function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["09-bootstrapReady"]) return;
  C["09-bootstrapReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const setAudio=(...args)=>C.setAudio(...args);
  const isPlaying=(...args)=>C.isPlaying(...args);
  const pruneAudioState=(...args)=>C.pruneAudioState(...args);
  const readMediaSession=(...args)=>C.readMediaSession(...args);
  const readParentSpeech=(...args)=>C.readParentSpeech(...args);
  const setSessionState=(...args)=>C.setSessionState(...args);
  const syncShell=(...args)=>C.syncShell(...args);
  const bringToFront=(...args)=>C.bringToFront(...args);
  const getActiveTab=(...args)=>C.getActiveTab(...args);
  const syncGlobalHeader=(...args)=>C.syncGlobalHeader(...args);
  const setActiveTab=(...args)=>C.setActiveTab(...args);
  const addTab=(...args)=>C.addTab(...args);
  const removeTab=(...args)=>C.removeTab(...args);
  const updateTabUrl=(...args)=>C.updateTabUrl(...args);
  const toggleFav=(...args)=>C.toggleFav(...args);
  const openTabSwitcher=(...args)=>C.openTabSwitcher(...args);
  const closeTabSwitcher=(...args)=>C.closeTabSwitcher(...args);
  const toggleCollapse=(...args)=>C.toggleCollapse(...args);
  const togglePeek=(...args)=>C.togglePeek(...args);
  const toggleIdleManual=(...args)=>C.toggleIdleManual(...args);
  const maximizeWindow=(...args)=>C.maximizeWindow(...args);
  const minimizeWindow=(...args)=>C.minimizeWindow(...args);
  const closeWindow=(...args)=>C.closeWindow(...args);
  const bindWindowControls=(...args)=>C.bindWindowControls(...args);
  const createSessionWindow=(...args)=>C.createSessionWindow(...args);
  const saveSessions=(...args)=>C.saveSessions(...args);
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  const restoreSessions=(...args)=>C.restoreSessions(...args);
  Object.assign(C,{navigateActiveWindow});
  // Δ7: o boot não depende de cache de assets; aguarda os módulos e o DOM.
  if(document.readyState==='loading') await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  state.bootPhase='restore';
  let savedSessions=[];
  try { savedSessions=await C.readSavedSessions(); restoreSessions(savedSessions); }
  catch(error){state.restoreUncertain=true;console.error('IFSW Δ7: restauração incompleta',error);}
  state.d69Restored=state.restoreUncertain || savedSessions.length>0;
  if(state.restoreUncertain) { console.warn('IFSW Δ7: cofre não confirmado; gravação protegida nesta sessão.'); setTimeout(()=>global.toast?.('Cofre não confirmado. Abas abertas; dados antigos preservados. Recarregue antes de editar.'),500); }
  state.bootPhase='bind';

  $$(SESSION_SEL).forEach(win => {
    bindWindowControls(win);
    if (!sessionMeta.has(win.id)) {
      setSessionState(win.id, win.querySelector('.win-frame') ? SessionState.ACTIVE : SessionState.CREATED);
    }
  });

  if (!state.activeWindow) state.activeWindow = getWin(INITIAL_ID) || $$(SESSION_SEL)[0] || null;
  if (state.activeWindow) bringToFront(state.activeWindow);
  syncGlobalHeader();
  syncShell();

  const urlInputNav = document.getElementById('urlInputNav');
  const goNavBtn = document.getElementById('goNavBtn');
  function navigateActiveWindow() {
    if (!state.activeWindow || !urlInputNav) return;
    let val = urlInputNav.value.trim();
    if (!val) return;
    if (!/^(https?:|about:|blob:)/i.test(val)) val = 'https://' + val;
    const tab = getActiveTab(state.activeWindow);
    if (tab) updateTabUrl(state.activeWindow, tab.id, val);
    else {
      const frame = state.activeWindow.querySelector('.win-frame');
      if (frame) frame.src = val;
    }
    syncGlobalHeader();
  }
  goNavBtn?.addEventListener('click', navigateActiveWindow);
  urlInputNav?.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); navigateActiveWindow(); }
  });
  urlInputNav?.addEventListener('blur', () => syncGlobalHeader());

  document.getElementById('globalTabBtn')?.addEventListener('click', e => {
    e.stopPropagation();
    openTabSwitcher(state.activeWindow);
  });

  document.getElementById('openKobBtn')?.addEventListener('click', e => {
    e.stopPropagation();
    createSessionWindow();
  });

  document.getElementById('closeTabSwitcher')?.addEventListener('click', closeTabSwitcher);
  document.querySelectorAll('#tabSwitcherOverlay [data-action]').forEach(btn=>btn.addEventListener('click',e=>{
    e.stopPropagation();const win=state.currentSwitcherWin;if(!win)return;closeTabSwitcher();
    if(btn.dataset.action==='maximize')maximizeWindow(win.id);
    else if(btn.dataset.action==='minimize')minimizeWindow(win.id);
    else if(btn.dataset.action==='collapse')toggleCollapse(win.id);
  }));

  document.getElementById('newTabBtn')?.addEventListener('click', () => {
    const composer = document.getElementById('tabNewComposer');
    const input = document.getElementById('tabNewUrl');
    const quick = document.getElementById('tabQuickLinks');
    composer?.classList.toggle('open');
    if (input) { input.value = 'https://'; input.focus(); }
    if (quick) {
      quick.innerHTML = '';
      ['https://www.infodose.com.br/splash', 'https://kodux78k.github.io/a-Infodose/'].forEach(u => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tab-quick-link';
        b.textContent = u.replace(/^https?:\/\//, '');
        b.onclick = () => { if (input) input.value = u; };
        quick.appendChild(b);
      });
    }
  });

  document.getElementById('tabCreateConfirm')?.addEventListener('click', () => {
    if (!state.currentSwitcherWin) return;
    let u = (document.getElementById('tabNewUrl')?.value || '').trim();
    if (!u) return;
    if (!/^(https?:|about:|blob:)/i.test(u)) u = 'https://' + u;
    addTab(state.currentSwitcherWin, u);
  });

  if (stackWrap) {
    new MutationObserver(() => {
      scheduleSave();
      pruneAudioState();
    }).observe(stackWrap, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'id', 'data-state', 'data-audio']
    });
  }

  setInterval(() => {
    readMediaSession();
    readParentSpeech();

  }, AUDIO_POLL_MS);

  window.addEventListener('beforeunload', saveSessions);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveSessions();
  });

  global.bringToFront = bringToFront;
  global.createSessionWindow = createSessionWindow;
  global.togglePeek = togglePeek;
  global.toggleCollapse = toggleCollapse;
  global.toggleIdleManual = toggleIdleManual;
  global.maximizeWindow = maximizeWindow;
  global.minimizeWindow = minimizeWindow;
  global.closeWindow = closeWindow;
  global.syncShellMode = syncShell;

  global.IFSWTabs = Object.freeze({
    version: '1.3.0-nebula-tabs',
    openSwitcher: win => openTabSwitcher(win || state.activeWindow),
    closeSwitcher: closeTabSwitcher,
    getActiveWindow: () => state.activeWindow,
    getSnapshot: win => {
      if (!win) return null;
      const data = tabDataMap.get(win);
      return data ? { sessionId: win.id, activeId: data.activeId, tabs: data.tabs.map(t => ({ ...t })) } : null;
    },
    getActiveTab: win => getActiveTab(win || state.activeWindow),
    setActive: (win, tabId) => setActiveTab(win || state.activeWindow, tabId),
    add: (win, url, options) => addTab(win || state.activeWindow, url || '', options),
    addBatch: (win, entries) => C.addTabs(win || state.activeWindow, entries),
    remove: (win, tabId) => removeTab(win || state.activeWindow, tabId),
    toggleFavorite: (win, tabId) => toggleFav(win || state.activeWindow, tabId),
    updateUrl: (win, tabId, url) => updateTabUrl(win || state.activeWindow, tabId, url)
  });

  global.IFSWPersist = {
    save: saveSessions,
    restore: async () => restoreSessions(await C.readSavedSessions()),
    async clear() { try { localStorage.removeItem(LS_SESSIONS);localStorage.removeItem(LS_SESSIONS+'_time'); } catch (_) {} await C.vault.writeSessions({savedAt:Date.now(),list:[]}); },
    dump() { try { return JSON.parse(localStorage.getItem(LS_SESSIONS) || '[]'); } catch (_) { return []; } },
    setAudio(id, playing, source) { setAudio(id, playing, source || 'manual'); },
    isPlaying,
    listAudio() { return [...audioState.entries()].map(([id, v]) => ({ id, ...v })); }
  };
  state.booted=true;
  state.bootPhase=state.restoreUncertain?"recovery":"ready";
  global.dispatchEvent(new Event("ifsw:ready"));

})(window);


