

/* iFSw Δ7 · 08-persistence */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["08-persistenceReady"]) return;
  C["08-persistenceReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const setSessionState=(...args)=>C.setSessionState(...args);
  const getTabData=(...args)=>C.getTabData(...args);
  const validURL=(...args)=>C.validURL(...args);
  const restoreGeometry=(...args)=>C.restoreGeometry(...args);
  const addDockBubble=(...args)=>C.addDockBubble(...args);
  const bindWindowControls=(...args)=>C.bindWindowControls(...args);
  Object.assign(C,{serializeSession,saveSessions,scheduleSave,buildRestoredSession,restoreSessions});
  function serializeSession(win) {
    if (!win || win.id === 'tabSwitcherOverlay') return null;
    const frame = win.querySelector('.win-frame');
    const data = getTabData(win);
    const active = data.tabs.find(t=>t.id===data.activeId);
    const localDoc=active?.url?.startsWith('data:text/html;charset=utf-8,');
    let url = null, srcdoc = null;
    if (frame && !localDoc) {
      if (C.frameBridge.source(frame)!=null) srcdoc=C.frameBridge.source(frame);
      else if (frame.hasAttribute('srcdoc')) {const doc=new DOMParser().parseFromString(frame.srcdoc,'text/html');doc.querySelectorAll('script[data-ifsw-doc-bridge]').forEach(n=>n.remove());srcdoc=doc.documentElement.outerHTML;}
      else if (frame.src && !frame.src.startsWith('about:') && !frame.src.startsWith('blob:')) url = frame.src;
      else if (frame.srcdoc) srcdoc = frame.srcdoc.slice(0, 50000);
    }
    if(!frame && sessionStore.has(win.id)){const saved=sessionStore.get(win.id);url=saved.url;srcdoc=saved.snapshot;}
    if(localDoc) {url=null;srcdoc=null;} // conteúdo canônico em tabs
    const cls = [...win.classList].filter(c =>
      ['peeked', 'collapsed', 'maximized', 'minimized', 'suspended', 'audio-minimized', 'd45-immersive', 'd49-compact'].includes(c)
    );
    const stylePos = {};
    ['width', 'height'].forEach(p => {
      if (win.style[p]) stylePos[p] = win.style[p];
    });
    const a = audioState.get(win.id);
    return {
      id: win.id,
      restoreMode: win.dataset.restoreMode,
      restoreGeometry: win.dataset.restoreGeometry,
      isInitial: win.id === INITIAL_ID,
      url,
      srcdoc,
      tabs: data,
      cls,
      state: win.dataset.state || null,
      audio: a ? { playing: a.playing, source: a.source } : null,
      stylePos,
      order: stackWrap ? [...stackWrap.children].indexOf(win) : 0
    };
  }

  let writes=Promise.resolve();
  function localSnapshot(){
    try {return {savedAt:Number(localStorage.getItem(LS_SESSIONS+'_time')||0),list:JSON.parse(localStorage.getItem(LS_SESSIONS)||'[]')};}catch(_){return {savedAt:0,list:[]};}
  }
  async function readSavedSessions(){
    const local=localSnapshot();let stored;
    try {stored=await C.vault.readSessions();}catch(_){}
    if (!stored && !local.savedAt) {
      // Read old data only; subsequent writes use this variant's own key.
      let legacy = {savedAt:0,list:[]};
      try {
        const key = 'dual_sessions_delta45' + C.legacyNamespace;
        legacy = {savedAt:Number(localStorage.getItem(key+'_time')||0),list:JSON.parse(localStorage.getItem(key)||'[]')};
        const db = await C.vault.readLegacySessions();
        if (db && db.savedAt >= legacy.savedAt && Array.isArray(db.list)) legacy = db;
      } catch (_) {}
      return legacy.list;
    }
    return stored && stored.savedAt>=local.savedAt && Array.isArray(stored.list)?stored.list:local.list;
  }
  C.readSavedSessions=readSavedSessions;
  function saveSessions(){
    if(!stackWrap||!C.state.booted)return Promise.resolve(false);
    const list=[...stackWrap.querySelectorAll(SESSION_SEL)].map(serializeSession).filter(Boolean);
    const snapshot={savedAt:Date.now(),list:JSON.parse(JSON.stringify(list))};
    let localOK=false;
    try{localStorage.setItem(LS_SESSIONS,JSON.stringify(list));localStorage.setItem(LS_SESSIONS+'_time',String(snapshot.savedAt));localOK=true;}catch(_){}
    writes=writes.catch(()=>{}).then(async()=>{
      try{await C.vault.writeSessions(snapshot);return true;}catch(_){
        if(!localOK&&!state.storageWarning){state.storageWarning=true;global.toast?.('Não foi possível salvar as sessões: armazenamento indisponível.');console.warn('IFSW: falha no armazenamento de sessões');}
        return localOK;
      }
    });return writes;
  }

  function scheduleSave() {
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(saveSessions, SAVE_DEBOUNCE);
  }

  function buildRestoredSession(s) {
    const win = document.createElement('div');
    win.className = ['session-window', ...(s.cls || [])].join(' ');
    win.id = s.id;
    win.dataset.d48HeadRestored='1';
    if (s.restoreMode) win.dataset.restoreMode = s.restoreMode;
    if (s.restoreGeometry) win.dataset.restoreGeometry = s.restoreGeometry;
    if (s.state) win.dataset.state = s.state;
    // A reprodução real não é inferida de um snapshot.
    Object.entries(s.stylePos || {}).forEach(([k,v])=>{if(['width','height','position'].includes(k))win.style[k]=v;});

    if (s.tabs?.tabs?.length) tabDataMap.set(win,s.tabs);
    const tabsCount = s.tabs?.tabs?.length || 1;
    const activeTab = s.tabs?.tabs?.find(t => t.id === s.tabs.activeId) || s.tabs?.tabs?.[0];
    const src = [activeTab?.url, s.url].find(validURL) || 'about:blank';

    win.innerHTML = `
      <div class="win-hdr">
        <div class="win-controls">
          <button type="button" data-action="collapse" title="Colapsar" aria-label="Colapsar">−</button>
          <button type="button" data-action="tab-switcher" class="tab-counter" title="Abas">${tabsCount}</button>
          <button type="button" data-action="maximize" title="Maximizar" aria-label="Maximizar">⛶</button>
          <button type="button" data-action="minimize" title="Minimizar" aria-label="Minimizar">۞</button>
          <button type="button" data-action="close" title="Fechar" aria-label="Fechar">✕</button>
        </div>        <div class="win-navrow" style="flex:2;min-width:0;pointer-events:auto;">
          <input class="win-urlbar" type="text" placeholder="Digite uma URL..." spellcheck="false" autocomplete="off">
          <button class="win-go-btn" type="button">Go</button>
        </div>
      </div>
      <iframe class="win-frame" data-runtime="nav"></iframe>
    `;

    const frame=win.querySelector('.win-frame');
    frame.dataset.ttsOwner=activeTab?.ttsOwner||'auto';
    if(src.startsWith('data:text/html;charset=utf-8,')) C.mountTab(frame,activeTab||{url:src});
    else if(s.srcdoc!=null){C.frameBridge.mount(frame,s.srcdoc);}else C.mountTab(frame,activeTab?.url===src?activeTab:{url:src});
    return win;
  }

  function restoreSessions(list = localSnapshot().list) {
    if (!stackWrap) return;
    if (!Array.isArray(list) || !list.length) return;
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    list.forEach(s => {
      if(!s?.id || typeof s.id!=='string' || !/^session-[\w-]+$/.test(s.id)) return;
      let node=getWin(s.id);
      if(node && node.dataset.wired==='1') return;
      if(node && s.id===INITIAL_ID) {
        const allowed=['peeked','collapsed','maximized','minimized','suspended','audio-minimized','d45-immersive','d49-compact'];
        allowed.forEach(c=>node.classList.toggle(c,(s.cls||[]).includes(c)));
        if(s.restoreMode)node.dataset.restoreMode=s.restoreMode;
        if(s.restoreGeometry)node.dataset.restoreGeometry=s.restoreGeometry;
        for(const k of ['width','height','position'])if(s.stylePos?.[k])node.style[k]=s.stylePos[k];
        if(s.tabs?.tabs?.length)tabDataMap.set(node,s.tabs);
        const frame=node.querySelector('.win-frame');
        if(frame){const active=s.tabs?.tabs?.find(t=>t.id===s.tabs.activeId);if(active?.url?.startsWith('data:text/html;charset=utf-8,'))C.mountTab(frame,active);else if(s.srcdoc!=null){C.frameBridge.mount(frame,s.srcdoc);}else if(active&&validURL(active.url))C.mountTab(frame,active);else if(validURL(s.url))C.mountTab(frame,{url:s.url});}
      } else if(!node) {node=buildRestoredSession(s);stackWrap.appendChild(node);}
      else return;
      const suspended=s.state===SessionState.SUSPENDED || node.classList.contains('suspended');
      if(suspended){
        const frame=node.querySelector('.win-frame');
        const url=s.url||s.tabs?.tabs?.find(t=>t.id===s.tabs.activeId)?.url||frame?.src;
        sessionStore.set(s.id,{url:s.srcdoc!=null?null:url,snapshot:s.srcdoc??null});
        if(frame)C.frameBridge.clear(frame);frame?.remove();node.dataset.suspended='true';node.classList.add('suspended');
        if(!suspendedQueue.includes(s.id))suspendedQueue.push(s.id);
      }
      node.classList.remove('audio-minimized');
      bindWindowControls(node);
      setSessionState(s.id,suspended?SessionState.SUSPENDED:SessionState.ACTIVE);
      if(node.classList.contains('minimized'))addDockBubble(s.id);
    });
  }

})(window);


