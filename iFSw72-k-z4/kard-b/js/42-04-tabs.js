



/* iFSw Δ7 · 04-tabs */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["04-tabsReady"]) return;
  C["04-tabsReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  Object.assign(C,{getTabData,saveTabs,validURL,loadTabs,getActiveTab,renderTabCounter,syncGlobalHeader,mountTab,setActiveTab,addTab,addTabs,removeTab,updateTabUrl,toggleFav,copyTabUrl,renderTabSwitcher,openTabSwitcher,closeTabSwitcher});
  function getTabData(win) {
    if (!tabDataMap.has(win)) {
      const initialUrl = win.querySelector('.win-frame')?.getAttribute('src') || 'https://www.infodose.com.br/splash';
      const tabs = [{ id: 'tab-' + Date.now(), url: initialUrl, title: initialUrl.includes('KardHomee2.html') ? 'Workspace · Home' : initialUrl==='about:blank' ? 'Nova nave' : 'Infodose Splash', fav: true, ...(initialUrl.includes('KardHomee2.html') ? {ttsOwner:'document'} : {}) }];
      tabDataMap.set(win, { tabs, activeId: tabs[0].id });
    }
    return tabDataMap.get(win);
  }

  function saveTabs(win) {
    const data = tabDataMap.get(win);
    if (!data || !win?.id) return;
    // O snapshot completo é gravado pelo motor de persistência.
    try {
      window.dispatchEvent(new CustomEvent('ifsw:tabs-change', {
        detail: { sessionId: win.id, activeId: data.activeId, tabs: data.tabs.map(t => ({ ...t })) }
      }));
    } catch (_) {}
    scheduleSave();
  }

  function validURL(value) {
    if (typeof value === 'string' && value.startsWith('data:text/html;charset=utf-8,')) return true;
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:', 'blob:'].includes(url.protocol) || url.href === 'about:blank' ||
        (url.protocol === 'file:' && location.protocol === 'file:');
    } catch { return false; }
  }

  function loadTabs(win) {
    try {
      const raw = localStorage.getItem(LS_TABS_PFX + win.id);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && Array.isArray(data.tabs)) {
          data.tabs = data.tabs.filter(t => t && typeof t.id === 'string' && validURL(t.url));
          if (!data.tabs.length) return false;
          if (!data.tabs.some(t => t.id === data.activeId)) data.activeId = data.tabs[0].id;
          tabDataMap.set(win, data);
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function getActiveTab(win) {
    const data = getTabData(win);
    return data.tabs.find(t => t.id === data.activeId) || data.tabs[0] || null;
  }

  function renderTabCounter(win) {
    const data = tabDataMap.get(win);
    const btn = win?.querySelector('.tab-counter');
    if (data && btn) btn.textContent = String(data.tabs.length);
  }

  function syncGlobalHeader() {
    const urlInput = document.getElementById('urlInputNav');
    const count = document.getElementById('globalTabCount');
    if (!state.activeWindow) {
      if (urlInput && document.activeElement !== urlInput) urlInput.value = '';
      if (count) count.textContent = '0';
      return;
    }
    const data = getTabData(state.activeWindow);
    const activeTab = getActiveTab(state.activeWindow);
    const frame = state.activeWindow.querySelector('.win-frame');
    let currentUrl = activeTab?.url || frame?.getAttribute('src') || '';
    try {
      if (C.frameBridge.source(frame)==null && frame?.contentWindow?.location?.href && frame.contentWindow.location.href !== 'about:blank') {
        currentUrl = frame.contentWindow.location.href;
      }
    } catch (_) {}

    if (urlInput && document.activeElement !== urlInput) {
      urlInput.value = activeTab?.kind === 'document' || currentUrl.startsWith('data:') ? '' : currentUrl;
      urlInput.placeholder = activeTab?.kind === 'document' ? activeTab.title || 'Documento' : 'URL…';
    }
    if (count) count.textContent = String(data.tabs.length);
    renderTabCounter(state.activeWindow);
  }

  function mountTab(frame, tab) {
    if (!frame || !tab) return;
    const url = tab.url || 'about:blank';
    if(global.Delta41TTS)global.Delta41TTS.bind(frame,tab);else frame.dataset.ttsOwner=tab.ttsOwner||'auto';
    if(!validURL(url)){C.frameBridge.clear(frame);frame.setAttribute('sandbox','');frame.dataset.ifswTrust='error';frame.removeAttribute('src');frame.srcdoc='<p>URL não permitida.</p>';return;}
    if (url.startsWith('data:text/html;charset=utf-8,')) {
      try { C.frameBridge.mount(frame,decodeURIComponent(url.slice('data:text/html;charset=utf-8,'.length)),tab); return; } catch(e){console.warn('IFSW: falha no Frame Bridge',e);C.frameBridge.clear(frame);frame.setAttribute('sandbox','');frame.dataset.ifswTrust='error';frame.removeAttribute('src');frame.srcdoc='<p>Falha ao renderizar documento. Abra novamente a aba.</p>';return;}
    }
    C.frameBridge.clear(frame);
    // URLs normais mantêm navegação nativa. Blob avulso não herda confiança.
    if (/^(data:|blob:)/i.test(url)) {frame.setAttribute('sandbox','allow-scripts allow-forms allow-downloads allow-popups');frame.dataset.ifswTrust='isolated';}
    else {frame.removeAttribute('sandbox');frame.dataset.ifswTrust='navigation';}
    frame.removeAttribute('srcdoc');
    frame.src = url;

  }

  function setActiveTab(win, tabId) {
    const data = getTabData(win);
    const tab = data.tabs.find(t => t.id === tabId);
    if (!tab) return;
    if (win.classList.contains("minimized")) C.restoreWindow(win.id);
    win.classList.remove("collapsed","peeked");
    data.activeId = tabId;
    C.bringToFront(win);
    C.syncShell();
    const input = win.querySelector('.win-urlbar');
    if(input) { input.value = tab.kind === 'document' || tab.url.startsWith('data:') ? '' : tab.url; input.placeholder = tab.title || 'URL…'; }
    saveTabs(win);
    renderTabCounter(win);
    const frame = win.querySelector('.win-frame');
    if (frame) mountTab(frame, tab);
    else if(win.dataset.suspended==='true') {sessionStore.set(win.id,{url:tab.url,snapshot:null});if(!win.classList.contains('minimized')) C.restoreSession(win.id);}
    syncGlobalHeader();
  }

  // Abas pertencem à janela informada, nunca à janela focada posteriormente.
  function addTabs(win, entries) {
    if (!win?.isConnected || !stackWrap.contains(win)) return [];
    const data = getTabData(win);
    const added = entries.filter(entry => entry && validURL(entry.url)).map(entry => ({
      id: 'tab-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10),
      url: entry.url,
      title: entry.title || entry.url.replace(/^https?:\/\//, '').split('/')[0] || 'Nova Aba',
      fav: false,
      ...(entry.ttsOwner ? {ttsOwner:entry.ttsOwner} : {}),
      ...(entry.ttsOwnerExplicit===true?{ttsOwnerExplicit:true}:{}),
      ...(entry.kind === 'document' ? {kind:'document', filename:entry.title, ...(entry.format ? {format:entry.format} : {}), ...(entry.docId ? {docId:entry.docId} : {}), ...(typeof entry.originalText==='string'?{originalText:entry.originalText}:{})} : {})
    }));
    if (!added.length) return [];
    data.tabs.push(...added);
    // Ativa somente a última importada, sem carregar todos os documentos no iframe.
    setActiveTab(win, added[added.length - 1].id);
    if (win.dataset.suspended === 'true' && !win.classList.contains('minimized')) C.restoreSession(win.id);
    closeTabSwitcher();
    return added;
  }

  function addTab(win, url = '', options = {}) {
    const targetUrl = url || 'https://www.infodose.com.br/splash';
    return addTabs(win, [{url:targetUrl, title:options.title, kind:options.kind}])[0] || null;
  }

  function removeTab(win, tabId) {
    const data = getTabData(win);
    if (data.tabs.length <= 1) return;
    const idx = data.tabs.findIndex(t => t.id === tabId);
    if (idx === -1) return;
    const previousId = data.activeId;
    data.tabs.splice(idx, 1);
    if (data.activeId === tabId) {
      data.activeId = data.tabs[Math.min(idx, data.tabs.length - 1)].id;
    }
    saveTabs(win);
    renderTabCounter(win);
    const frame = win.querySelector('.win-frame');
    const active = getActiveTab(win);
    if (active && active.id !== previousId) {if(frame){mountTab(frame,active);}else if(win.dataset.suspended==='true')sessionStore.set(win.id,{url:active.url,snapshot:null});}
    syncGlobalHeader();
    if (state.currentSwitcherWin === win && document.getElementById('tabSwitcherOverlay')?.classList.contains('open')) {
      renderTabSwitcher(win);
    }
  }

  function updateTabUrl(win, tabId, newUrl) {
    const data = getTabData(win);
    const tab = data.tabs.find(t => t.id === tabId);
    if (!tab) return;
    if (!validURL(newUrl)) return;
    C.frameBridge.revoke(tab);
    if(tab.url!==newUrl){delete tab.ttsOwner;delete tab.ttsOwnerExplicit;}
    tab.url = newUrl;
    delete tab.kind; delete tab.filename; delete tab.docId; delete tab.format; delete tab.originalText;
    tab.title = newUrl.replace(/^https?:\/\//, '').split('/')[0] || 'Nova Aba';
    saveTabs(win);
    if (data.activeId === tabId) {
      const frame = win.querySelector('.win-frame');
      if (frame) mountTab(frame, tab);
      else if(win.dataset.suspended==='true') sessionStore.set(win.id,{url:newUrl,snapshot:null});
    }
    syncGlobalHeader();
    if (state.currentSwitcherWin === win && document.getElementById('tabSwitcherOverlay')?.classList.contains('open')) {
      renderTabSwitcher(win);
    }
  }

  function toggleFav(win, tabId) {
    const data = getTabData(win);
    const tab = data.tabs.find(t => t.id === tabId);
    if (!tab) return;
    tab.fav = !tab.fav;
    saveTabs(win);
    if (state.currentSwitcherWin === win && document.getElementById('tabSwitcherOverlay')?.classList.contains('open')) {
      renderTabSwitcher(win);
    }
  }

  async function copyTabUrl(url) {
    if (!url) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(url); return true; } catch (_) {}
    }
    const area = document.createElement('textarea');
    area.value = url;
    area.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;';
    document.body.appendChild(area);
    try { area.focus(); area.select(); area.setSelectionRange(0, area.value.length); return document.execCommand('copy'); }
    catch (_) { return false; }
    finally { area.remove(); }
  }

  // Apresentação apenas; o snapshot e os contratos de abas permanecem intactos.
  let tabFilter = 'all', renderEpoch=0;
  const isDocument = tab => tab.kind === 'document' || String(tab.url || '').startsWith('data:text/html');
  function renderTabSwitcher(win, revealActive = false) {
    const grid = document.getElementById('tabGrid');
    const data = tabDataMap.get(win);
    if (!grid) return;
    const title = document.getElementById('tabSwitcherTitle');
    if(title) title.textContent = 'Almas Líber · ' + (data?.tabs?.length || 0);
    const epoch=++renderEpoch;
    const previousScroll = grid.scrollLeft;
    grid.replaceChildren();
    const filters = document.getElementById('tabCategories');
    if (filters) {
      filters.querySelectorAll('[data-tab-filter]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.tabFilter === tabFilter));
        button.onclick = () => { tabFilter = button.dataset.tabFilter; grid.scrollLeft = 0; renderTabSwitcher(win); };
      });
    }
    if(tabFilter==='symbols'){renderSymbolApps(win,grid);return;}
    if(tabFilter==='vault'){renderVault(win,grid,epoch);return;}
    if(tabFilter==='universe'){window.Delta41Universe?.render(win);return;}
    const shown = (data?.tabs || []).filter(tab => tabFilter === 'all' || (tabFilter === 'fav' && tab.fav) || (tabFilter === 'doc' && isDocument(tab)));
    const railTitle = document.getElementById('tabRailTitle');
    const railCount = document.getElementById('tabRailCount');
    if (railTitle) railTitle.textContent = ({all:'Abas abertas',fav:'Favoritos',doc:'Documentos'})[tabFilter];
    if (railCount) railCount.textContent = `${shown.length} / ${data?.tabs?.length || 0}`;
    if (!shown.length) {
      grid.innerHTML = `<div class="tab-empty"><div class="tab-empty-icon">◌</div><div class="tab-empty-title">Nenhuma aba nesta categoria</div><div class="tab-empty-text">Selecione Todas ou abra uma nova aba.</div></div>`;
      return;
    }
    shown.forEach(tab => {
      const card = document.createElement('div');
      card.className = 'tab-card carrossel-cartao' + (tab.id === data.activeId ? ' active ativo' : '');
      card.dataset.kind = isDocument(tab) ? 'document' : 'url';
      card.dataset.tabId = tab.id;
      card.innerHTML = `
        <div class="tab-card-inner">
          <button type="button" class="tab-card-main" aria-label="Abrir aba">
            <span class="tab-card-head">
              <span class="tab-pill-cover" aria-hidden="true">
                <span class="tab-pill-kicker"></span>
                <span class="tab-favicon"></span>
                
              </span>
              <span class="tab-card-info">
                <span class="tab-title"></span>
                <span class="tab-url"></span>
              </span>
            </span>
          </button>
          <div class="tab-card-footer">
            <span class="tab-status">${tab.id === data.activeId ? '<span class="tab-active-dot"></span> Ativa' : 'Em espera'}</span>
            <div class="tab-card-actions" role="group" aria-label="Ações da aba">
              <button type="button" class="tab-action tab-fav ${tab.fav ? 'active' : ''}" aria-pressed="${!!tab.fav}" title="${tab.fav ? 'Remover favorito' : 'Favoritar aba'}" aria-label="${tab.fav ? 'Remover favorito' : 'Favoritar aba'}">${tab.fav ? '★' : '☆'}</button>
              <button type="button" class="tab-action tab-copy" title="Copiar ${tab.url?.startsWith('data:') ? 'link do documento local' : 'link'}" aria-label="Copiar link">⧉</button>
              <button type="button" class="tab-action tab-download" data-action="download" title="Baixar original" aria-label="Baixar original" ${isDocument(tab)?'':'hidden'}><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/></svg></button>
              <button type="button" class="tab-action tab-close" title="${data.tabs.length <= 1 ? 'A última aba não pode ser fechada' : 'Fechar aba'}" aria-label="Fechar aba" ${data.tabs.length <= 1 ? 'disabled' : ''}>×</button>
            </div>
          </div>
        </div>
      `;
      card.querySelector('.tab-title').textContent = tab.title || 'Nova Aba';
      card.querySelector('.tab-url').textContent = tab.url?.startsWith('data:') ? (tab.docId?'Pílula salva · '+(tab.format||'doc').toUpperCase():'Documento local') : tab.url || '';
      const documentTab = isDocument(tab);
      const ext = tab.format?.toUpperCase() || String(tab.filename || tab.title || '').match(/\.([a-z0-9]+)$/i)?.[1]?.toUpperCase();
      card.querySelector('.tab-favicon').textContent = documentTab ? '[=]' : '◉';
      if(!documentTab&&/^https?:\/\//i.test(tab.url||'')){const icon=card.querySelector('.tab-favicon');window.DI_ICON_LOADER?.resolveIcon(tab.url).then(url=>{if(!url||!icon.isConnected||!/^https?:\/\//i.test(url))return;const img=document.createElement('img');img.alt='';img.loading='lazy';img.style.cssText='width:100%;height:100%;object-fit:contain;border-radius:inherit';img.onerror=()=>{icon.textContent='◉';};img.src=url;icon.replaceChildren(img);}).catch(()=>{});}
      card.querySelector('.tab-pill-kicker').textContent = documentTab ? (ext || 'DOC') : 'WEB';
      
      card.querySelector('.tab-card-main').setAttribute('aria-current', String(tab.id === data.activeId));
      card.querySelector('.tab-card-main').setAttribute('aria-label', 'Abrir ' + (tab.title || 'Nova Aba'));
      card.querySelector('.tab-title').title = tab.title || 'Nova Aba';
      // Controle explícito também para a aba já ativa ou restaurada.
      if(C.frameBridge.eligible(tab)){
        const trustButton=document.createElement('button');
        trustButton.type='button';trustButton.className='tab-action';
        const paintTrust=()=>{const on=C.frameBridge.trusted(tab);trustButton.textContent=on?'🔓':'🔒';trustButton.title=on?'Revogar acesso sem sandbox':'Autorizar HTML sem sandbox';trustButton.setAttribute('aria-label',trustButton.title);};
        paintTrust();
        trustButton.onclick=e=>{e.stopPropagation();if(!e.isTrusted)return;
          if(C.frameBridge.trusted(tab)) {
            C.frameBridge.revoke(tab);
            // Revogação remonta todas as instâncias desse conteúdo.
            for(const w of stackWrap.querySelectorAll(SESSION_SEL)){const t=getActiveTab(w),f=w.querySelector('.win-frame');if(f&&t?.url===tab.url)mountTab(f,t);}
            paintTrust();
          } else if(C.frameBridge.authorize(tab)){setActiveTab(win,tab.id);closeTabSwitcher();}
        };
        card.querySelector('.tab-card-actions').prepend(trustButton);
      }
      card.querySelector('.tab-card-main').addEventListener('click', e => {
        setActiveTab(win, tab.id);
        closeTabSwitcher();
      });
      card.querySelector('.tab-fav')?.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        toggleFav(win, tab.id);
      });
      card.querySelector('.tab-copy')?.addEventListener('click', async function (e) {
        e.preventDefault(); e.stopPropagation();
        const original=!!tab.docId||typeof tab.originalText==='string';
        const ok = original?await C.nebula.copyOriginal(tab):await copyTabUrl(tab.url || '');
        this.textContent = ok ? '✓' : '!';
        this.setAttribute('aria-label', ok ? (original?'Original copiado':'Link copiado') : 'Não foi possível copiar');
        const status = document.getElementById('tabActionStatus');
        if(status) status.textContent = ok ? (original?'Original copiado':'Link copiado') : 'Não foi possível copiar';
        setTimeout(() => { if (this.isConnected) { this.textContent = '⧉'; this.setAttribute('aria-label','Copiar link'); } }, 1200);
      });
      if(tab.docId||typeof tab.originalText==='string'){const copy=card.querySelector('.tab-copy');copy.title='Copiar conteúdo original';copy.setAttribute('aria-label','Copiar conteúdo original');}
      card.querySelector('.tab-download')?.addEventListener('click', e=>{e.stopPropagation();window.CobOS?.downloadTab(tab);});
      card.querySelector('.tab-close')?.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        removeTab(win, tab.id);
      });
      grid.appendChild(card);
    });
    grid.scrollLeft = previousScroll;
    if (revealActive) requestAnimationFrame(() => {
      const active = grid.querySelector('.tab-card.active');
      if (active && grid.clientWidth) grid.scrollLeft = Math.max(0, active.offsetLeft - grid.offsetLeft);
    });
  }

  function renderSymbolApps(win, grid) {
    const buttons = [...document.querySelectorAll('#symbol-buttons-container > button[data-url]')];
    const rail = document.getElementById('tabRailTitle');
    const count = document.getElementById('tabRailCount');
    if (rail) rail.textContent = 'Symbol Apps';
    if (count) count.textContent = String(buttons.length);
    if (!buttons.length) {
      const empty = document.createElement('div');
      empty.className = 'tab-empty';
      empty.textContent = 'Adicione atalhos pelo + do Symbol Bar.';
      grid.append(empty);
    }
    buttons.forEach((shortcut, index) => {
      if (!validURL(shortcut.dataset.url)) return;
      const card = document.createElement('div');
      card.className = 'tab-card carrossel-cartao d49-symbol-app';
      card.dataset.kind = 'url';
      card.dataset.symbolUrl = shortcut.dataset.url;
      card.innerHTML = `<div class="tab-card-inner"><button type="button" class="tab-card-main"><span class="tab-card-head"><span class="tab-pill-cover"><span class="tab-pill-kicker">APP</span><span class="tab-favicon"></span></span><span class="tab-card-info"><span class="tab-title"></span></span></span></button><div class="tab-card-footer"><span class="tab-status">Symbol App</span></div></div>`;
      const title = shortcut.title || shortcut.getAttribute('aria-label') || 'App';
      card.querySelector('.tab-title').textContent = title;
      
      const main = card.querySelector('.tab-card-main');
      main.setAttribute('aria-label', 'Abrir ' + title);
      main.onclick = () => window.CobOS?.openURL(shortcut.dataset.url, title, win);
      const icon = card.querySelector('.tab-favicon');
      const loaded = shortcut.querySelector('img:not([hidden])');
      const fallback = shortcut.querySelector('svg');
      if (loaded) {
        const img = loaded.cloneNode(true);
        img.onerror = () => icon.replaceChildren(fallback?.cloneNode(true) || document.createTextNode('◉'));
        icon.append(img);
      } else if (fallback) icon.append(fallback.cloneNode(true));
      else icon.textContent = '◉';
      grid.append(card);
    });
  }

  async function renderVault(win,grid,epoch){
    const title=document.getElementById('tabRailTitle'),count=document.getElementById('tabRailCount');
    title.textContent='Pílulas salvas · Cofre';count.textContent='…';
    const placeholder=document.createElement('div');placeholder.className='tab-empty';placeholder.textContent='Carregando pílulas…';grid.append(placeholder);
    const current=()=>epoch===renderEpoch&&tabFilter==='vault'&&state.currentSwitcherWin===win;
    const report=t=>{const el=document.getElementById('tabActionStatus');if(el)el.textContent=t;};
    let docs;try{docs=await C.vault.list();}catch(_){if(current()){placeholder.textContent='Cofre indisponível neste navegador.';count.textContent='—';}return;}
    if(!current())return;docs.sort((a,b)=>b.createdAt-a.createdAt);count.textContent=String(docs.length);
    if(!docs.length){placeholder.textContent='Nenhuma pílula salva. Use [+] Colar ou [v] Importar.';return;}
    grid.replaceChildren();
    const data=getTabData(win);
    docs.forEach((doc,i)=>{
      const existing=data.tabs.find(t=>t.docId===doc.id),active=existing?.id===data.activeId;
      const card=document.createElement('div');card.className='tab-card carrossel-cartao doc-pill'+(active?' active ativo':'');card.dataset.kind='document';card.dataset.docId=doc.id;
      const type=(doc.name.match(/\.([^.]+)$/)?.[1]||'txt').toUpperCase();
      card.innerHTML=`<div class="tab-card-inner"><button type="button" class="tab-card-main"><span class="tab-card-head"><span class="tab-pill-cover"><span class="tab-pill-kicker"></span><span class="tab-favicon">[=]</span></span><span class="tab-card-info"><span class="tab-title"></span><span class="tab-url"></span></span></span></button><div class="tab-card-footer"><span class="tab-status"></span><div class="tab-card-actions dp-acts"><button type="button" class="tab-action" data-pill-action="copy" title="Copiar original" aria-label="Copiar original">⧉</button><button type="button" class="tab-action" data-pill-action="download" data-action="download" title="Baixar original" aria-label="Baixar original"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/></svg></button><button type="button" class="tab-action" data-pill-action="delete" title="Excluir do cofre" aria-label="Excluir do cofre">×</button></div></div></div>`;
      card.querySelector('.tab-pill-kicker').textContent=type;card.querySelector('.tab-title').textContent=doc.name;card.querySelector('.tab-title').title=doc.name;card.querySelector('.tab-url').textContent= Math.ceil(new Blob([doc.text]).size/1024)+' KB · original';card.querySelector('.tab-status').textContent=active?'Aba ativa':existing?'Já aberta':'Salva no cofre';
      const main=card.querySelector('.tab-card-main');main.setAttribute('aria-label','Abrir '+doc.name);main.onclick=async()=>{main.disabled=true;try{await C.nebula.openSaved(doc,win,true);}catch(_){report('Não foi possível abrir.');}finally{main.disabled=false;}};
      card.querySelector('[data-pill-action=copy]').onclick=async()=>report(await copyTabUrl(doc.text)?'Original copiado':'Não foi possível copiar');
      card.querySelector('[data-pill-action=download]').onclick=()=>C.vault.download(doc);
      card.querySelector('[data-pill-action=delete]').onclick=async()=>{if(!confirm('Excluir a pílula do cofre? Abas abertas serão preservadas.'))return;try{await C.vault.remove(doc.id);if(current())renderTabSwitcher(win);}catch(_){report('Não foi possível excluir.');}};
      grid.append(card);
    });
  }

  function openTabSwitcher(win) {
    state.currentSwitcherWin = win || state.activeWindow;
    if (!state.currentSwitcherWin) return;
    document.getElementById('tabNewComposer')?.classList.remove('open');
    tabFilter = 'all';
    renderTabSwitcher(state.currentSwitcherWin, true);
    const overlay = document.getElementById('tabSwitcherOverlay');
    if (!overlay) return;
    overlay.classList.add('open');
    overlay.onclick = e => { if (e.target === overlay) closeTabSwitcher(); };
  }

  function closeTabSwitcher() {
    ++renderEpoch;
    document.getElementById('tabSwitcherOverlay')?.classList.remove('open');
    state.currentSwitcherWin = null;
  }

})(window);




