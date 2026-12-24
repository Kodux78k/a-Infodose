


/* iFSw Δ7 · 07-window-controls */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["07-window-controlsReady"]) return;
  C["07-window-controlsReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const setSessionState=(...args)=>C.setSessionState(...args);
  const getSessionState=(...args)=>C.getSessionState(...args);
  const touchSession=(...args)=>C.touchSession(...args);
  const enforceActiveBudget=(...args)=>C.enforceActiveBudget(...args);
  const suspendSession=(...args)=>C.suspendSession(...args);
  const restoreSession=(...args)=>C.restoreSession(...args);
  const syncShell=(...args)=>C.syncShell(...args);
  const bringToFront=(...args)=>C.bringToFront(...args);
  const getTabData=(...args)=>C.getTabData(...args);
  const saveTabs=(...args)=>C.saveTabs(...args);
  const validURL=(...args)=>C.validURL(...args);
  const loadTabs=(...args)=>C.loadTabs(...args);
  const getActiveTab=(...args)=>C.getActiveTab(...args);
  const renderTabCounter=(...args)=>C.renderTabCounter(...args);
  const syncGlobalHeader=(...args)=>C.syncGlobalHeader(...args);
  const updateTabUrl=(...args)=>C.updateTabUrl(...args);
  const openTabSwitcher=(...args)=>C.openTabSwitcher(...args);
  const toggleCollapse=(...args)=>C.toggleCollapse(...args);
  const togglePeek=(...args)=>C.togglePeek(...args);
  const toggleIdleManual=(...args)=>C.toggleIdleManual(...args);
  const exitNative=(...args)=>C.exitNative(...args);
  const maximizeWindow=(...args)=>C.maximizeWindow(...args);
  const minimizeWindow=(...args)=>C.minimizeWindow(...args);
  const normalizeWindow=(...args)=>C.normalizeWindow(...args);
  const makeResizeHandles=(...args)=>C.makeResizeHandles(...args);
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  Object.assign(C,{destroySession,closeWindow,handleHeaderClick,attachStateBadge,bindWindowControls,bindFrame,createSessionWindow});
  function destroySession(id) {
    const win = getWin(id);
    clearTimeout(timers.get(id)); timers.delete(id);
    if(win) exitNative(win);
    setSessionState(id, SessionState.CLOSED);
    document.getElementById('dock-' + id)?.remove();
    if (zStack.includes(win)) zStack.splice(zStack.indexOf(win), 1);
    win?.remove();
    sessionStore.delete(id);
    const idx = suspendedQueue.indexOf(id);
    if (idx !== -1) suspendedQueue.splice(idx, 1);
    if (win) tabDataMap.delete(win);
    try{localStorage.removeItem(LS_TABS_PFX+id);}catch(_){}
    if (state.activeWindow === win) state.activeWindow = $$(SESSION_SEL).slice(-1)[0] || null;
    syncGlobalHeader();
    syncShell();
  }

  function closeWindow(id) { destroySession(id); }

  function handleHeaderClick(e, id) {
    if (e.target.closest('.win-controls') || e.target.closest('button') || e.target.closest('input') || e.target.closest('.win-navrow') || e.target.closest('.d51-tabs')) return;
    const win = getWin(id); if (!win) return;
    bringToFront(win);
    // Gemini: single click peeks; double click maximizes.
    const old = timers.get(id);
    if (old) { clearTimeout(old); timers.delete(id); C.maximizeWindow(id); return; }
    const timer = setTimeout(() => { timers.delete(id); togglePeek(id); }, 250);
    timers.set(id, timer);
  }

  function attachStateBadge(win) {
    const hdr = win.querySelector('.win-hdr');
    if (!hdr || hdr.querySelector('.state-badge')) return;
    const badge = document.createElement('button');
    badge.type='button';badge.className='state-badge';badge.setAttribute('data-tts-ignore','');
    const resume=document.createElement('button');resume.type='button';resume.className='session-resume';resume.setAttribute('data-tts-ignore','');
    resume.innerHTML='<span aria-hidden="true">Ⅱ</span><small>Retomar sessão</small>';resume.setAttribute('aria-label','Retomar sessão suspensa');
    function wake(){ if(win.classList.contains('minimized')) return;win.classList.remove('collapsed','peeked');restoreSession(win.id);bringToFront(win);C.syncShell(); }
    badge.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(win.dataset.suspended==='true')wake();else suspendSession(win.id,true);});
    resume.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();wake();});
    (hdr.querySelector('.win-controls') || hdr).appendChild(badge);
    win.appendChild(resume);
    const syncBadge=()=>{const status=win.dataset.state||SessionState.CREATED;const paused=status===SessionState.SUSPENDED;
      badge.textContent=paused?'Ⅱ':status===SessionState.LOADING?'◌':'●';
      badge.title=paused?'Retomar sessão':'Suspender sessão';badge.setAttribute('aria-label',badge.title);badge.setAttribute('aria-pressed',String(paused));
      resume.hidden=!paused;
    };
    new MutationObserver(syncBadge).observe(win,{attributes:true,attributeFilter:['data-state']});syncBadge();
  }

  function bindWindowControls(win) {
    if (!win || win.dataset.wired === '1') return;
    win.dataset.wired = '1';
    normalizeWindow(win);
    if (!tabDataMap.has(win) && !loadTabs(win)) getTabData(win);
    renderTabCounter(win);
    makeResizeHandles(win);
    attachStateBadge(win);

    win.addEventListener('pointerdown', () => {
      global.__lastActiveSessionId = win.id;
      touchSession(win.id);
      if (state.activeWindow !== win) {
        state.activeWindow = win;
        syncGlobalHeader();
      }
    }, { passive: true, capture: true });

    const header = $('.win-hdr', win);
    header?.addEventListener('click', e => handleHeaderClick(e, win.id));

    const group=win.querySelector('.win-controls');
    if(group&&!group.querySelector('[data-action="close"]')){
      const close=document.createElement('button');close.type='button';close.dataset.action='close';close.title='Fechar aba ou sessão';close.setAttribute('aria-label',close.title);close.textContent='×';group.insertBefore(close,group.querySelector('.state-badge'));
    }
    win.querySelectorAll('.win-controls button[data-action]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        const act = btn.dataset.action;
        if (act === 'collapse') toggleCollapse(win.id);
        else if (act === 'maximize') maximizeWindow(win.id);
        else if (act === 'minimize') minimizeWindow(win.id);
        else if (act === 'tab-switcher') openTabSwitcher(win);
        else if (act === 'idle') toggleIdleManual(win.id);
        else if (act === 'close') {
          const data = C.getTabData(win);
          if (data.tabs.length > 1) C.removeTab(win, data.activeId);
          else closeWindow(win.id);
        }
      });
    });

    const input = $('.win-urlbar', win);
    const go = $('.win-go-btn', win);
    const applyLocalUrl = () => {
      if (!input) return;
      let url = input.value.trim();
      if (!url) return;
      if (!/^(https?:|about:|blob:)/i.test(url)) url = 'https://' + url;
      const activeTab = getActiveTab(win);
      if (activeTab) updateTabUrl(win, activeTab.id, url);
      input.value = url;
    };
    go?.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); applyLocalUrl(); });
    input?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); applyLocalUrl(); } });

    const frame = win.querySelector('.win-frame');
    if(frame){if(global.Delta41TTS)global.Delta41TTS.bind(frame,getActiveTab(win));else frame.dataset.ttsOwner=getActiveTab(win)?.ttsOwner||'auto';}
    bindFrame(win, frame);
    const active = getActiveTab(win);
    if (frame && active?.url && (active.url.startsWith('data:text/html;charset=utf-8,') ? C.frameBridge.source(frame)==null : !frame.hasAttribute('srcdoc') && frame.getAttribute('src') !== active.url)) C.mountTab(frame, active);
    if (input && active?.url) { input.value = active.kind === 'document' || active.url.startsWith('data:') ? '' : active.url; input.placeholder = active.title || 'URL…'; }
  }

  function bindFrame(win, frame) {
    if(!frame || frame.dataset.frameWired==='1') return;
    frame.id=win.id===INITIAL_ID?'frame':'frame-'+win.id;
    frame.dataset.frameWired='1';
    const input = $('.win-urlbar',win);
    frame.addEventListener('load', function () {
      try {
        const title = this.contentDocument?.title;
        const active = getActiveTab(win);
        if (title && active && active.kind !== 'document') { active.title = title; saveTabs(win); }
      } catch (_) {}
      if (C.frameBridge.source(this)==null && !this.hasAttribute('srcdoc') && this.src && !this.src.startsWith('about:')) {
        const active = getActiveTab(win);
        if (active && active.url !== this.src) { active.url = this.src; saveTabs(win); }
        if (input && document.activeElement !== input) input.value = this.src;
      }
      if (win.dataset.state === SessionState.LOADING) setSessionState(win.id, SessionState.ACTIVE);
      if (state.activeWindow === win) syncGlobalHeader();
    });

    frame?.addEventListener('click', () => {
      if (!win.classList.contains('maximized')) bringToFront(win);
    });

  }

  function createSessionWindow(opts = 'https://www.infodose.com.br/splash') {
    const config = typeof opts === 'string' ? { src: opts } : (opts || {});
    const src = config.src || config.url || 'https://www.infodose.com.br/splash';
    if (!validURL(src)) return null;
    state.counter++;
    const id = 'session-' + Date.now() + '-' + state.counter;
    const win = document.createElement('div');
    win.className = 'session-window' + (config.peeked ? ' peeked' : '');
    win.id = id;
    win.innerHTML = `
      <div class="win-hdr">
        <div class="win-controls">
          <button type="button" data-action="collapse" title="Colapsar" aria-label="Colapsar">−</button>
          <button type="button" data-action="tab-switcher" class="tab-counter" title="Abas">1</button>
          <button type="button" data-action="maximize" title="Maximizar" aria-label="Maximizar">⛶</button>
          <button type="button" data-action="minimize" title="Minimizar" aria-label="Minimizar">۞</button>
          <button type="button" data-action="close" title="Fechar" aria-label="Fechar">✕</button>
        </div>        <div class="win-navrow" style="flex:2;min-width:0;pointer-events:auto;">
          <input class="win-urlbar" type="text" placeholder="Digite uma URL..." spellcheck="false" autocomplete="off">
          <button class="win-go-btn" type="button">Go</button>
        </div>
      </div>
      <iframe class="win-frame" data-runtime="nav" sandbox=""></iframe>
    `;
    // A URL passa pela política antes da primeira navegação.
    const initialFrame=win.querySelector('.win-frame');
    const initialTab={id:'tab-'+Date.now(),url:src,title:config.title||(src.includes('KardHomee2.html')?'Workspace · Home':src==='about:blank'?'Nova nave':'Infodose Splash'),fav:true,...(src.includes('KardHomee2.html')?{ttsOwner:'document'}:{})};
    tabDataMap.set(win,{tabs:[initialTab],activeId:initialTab.id});
    C.mountTab(initialFrame,initialTab);
    stackWrap?.appendChild(win);
    setSessionState(id, SessionState.CREATED);
    enforceActiveBudget(id);
    setSessionState(id, SessionState.LOADING);
    bindWindowControls(win);
    if (config.title) { getActiveTab(win).title = config.title; saveTabs(win); }
    bringToFront(win);
    window.toast?.('Nova janela aberta');
    scheduleSave();
    return id;
  } 

})(window);



