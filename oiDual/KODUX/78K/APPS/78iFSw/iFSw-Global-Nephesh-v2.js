// ===== SCRIPT 1 / 3 =====
/* SOURCE: https://kodux78k.github.io/a-Infodose/js/modules/iFSw-base-nephesh.js */
(function () {
  'use strict';
  const ROOT = document.documentElement;
  const THEME_KEY = 'dual-theme';
  const stackWrap = document.getElementById('stackWrap');
  const dock = document.getElementById('dock');
  const timers = new Map();
  const sessionStore = new Map();
  const suspendedQueue = [];
  const MAX_SUSPENDED = 5;
  let counter = 1;
  let activeWindow = null;
  const tabDataMap = new WeakMap();
  const SessionState = {
    CREATED:   'created',
    LOADING:   'loading',
    ACTIVE:    'active',
    IDLE:      'idle',
    SUSPENDED: 'suspended',
    CLOSED:    'closed'
  };
  const Tier = {
    FREE:    'free',
    PRO:     'pro',
    PREMIUM: 'premium'
  };
  const TIER_LIMITS = {
    [Tier.FREE]:    { maxActive: 2, maxSuspended: 3,  maxSessions: 5  },
    [Tier.PRO]:     { maxActive: 4, maxSuspended: 6,  maxSessions: 12 },
    [Tier.PREMIUM]: { maxActive: 8, maxSuspended: 12, maxSessions: 30 }
  };
  const IDLE_AFTER_MS = 45000;
  const SUSPEND_AFTER_IDLE_MS = 90000;
  let currentTier = Tier.FREE;
  const sessionMeta = new Map();
  function currentLimits() {
    return TIER_LIMITS[currentTier] || TIER_LIMITS[Tier.FREE];
  }
  function countByStates(...states) {
    let n = 0;
    sessionMeta.forEach(meta => { if (states.includes(meta.state)) n++; });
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
    window.dispatchEvent(
      new CustomEvent('session:state-change', { detail: { id, state } })
    );
  }
  function getSessionState(id) {
    return sessionMeta.get(id)?.state || null;
  }
  function touchSession(id) {
    const meta = sessionMeta.get(id);
    if (!meta) return;
    meta.lastActive = Date.now();
    if (meta.state === SessionState.IDLE) {
      setSessionState(id, SessionState.ACTIVE);
    }
  }
  function leastRecentlyActiveSession(excludeId) {
    let oldestId = null;
    let oldestTime = Infinity;
    sessionMeta.forEach((meta, id) => {
      if (id === excludeId) return;
      const win = getWin(id);
      if (win && isMaximized(win)) return;
      if (meta.state !== SessionState.ACTIVE &&
          meta.state !== SessionState.IDLE &&
          meta.state !== SessionState.LOADING) return;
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
    currentTier = tier;
    enforceActiveBudget();
  }
  setInterval(() => {
    const now = Date.now();
    sessionMeta.forEach((meta, id) => {
      const win = getWin(id);
      if (!win) return;
      if (isMaximized(win)) {
        touchSession(id);
        return;
      }
      if (meta.state === SessionState.ACTIVE &&
          now - (meta.lastActive || 0) > IDLE_AFTER_MS) {
        setSessionState(id, SessionState.IDLE);
      } else if (meta.state === SessionState.IDLE &&
                 now - (meta.lastActive || 0) > SUSPEND_AFTER_IDLE_MS) {
        suspendSession(id);
      }
    });
  }, 10000);
  window.SessionLifecycle = {
    States: SessionState,
    Tiers: Tier,
    getState: getSessionState,
    listSessions() {
      return [...sessionMeta.entries()].map(([id, meta]) => ({ id, ...meta }));
    },
    setTier,
    getTier: () => currentTier,
    touch: touchSession,
    suspend: id => suspendSession(id),
    restore: id => restoreSession(id),
    close: id => destroySession(id),
    limits: () => currentLimits()
  };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  function getWin(id) { return document.getElementById(id); }
  function isMaximized(win) { return !!win?.classList.contains('maximized'); }
  const zStack = [];
  function bringToFront(win) {
    if (!win) return;
    const index = zStack.indexOf(win);
    if (index !== -1) zStack.splice(index, 1);
    zStack.push(win);
    zStack.forEach((item, i) => {
      if (!item.classList.contains('maximized')) {
        item.style.zIndex = String(1000 + i * 10);
      }
    });
    setActiveWindow(win);
  }
  function setActiveWindow(win) {
    if (activeWindow === win) return;
    activeWindow = win;
    syncGlobalHeader();
  }
  function syncGlobalHeader() {
    const urlInput = document.getElementById('urlInputNav');
    const count = document.getElementById('globalTabCount');
    if (!activeWindow) {
      if (urlInput) urlInput.value = '';
      if (count) count.textContent = '0';
      return;
    }
    const data = getTabData(activeWindow);
    const activeTab = data.tabs.find(t => t.id === data.activeId);
    if (urlInput) {
      urlInput.value = activeTab?.url || '';
    }
    if (count) {
      count.textContent = String(data.tabs.length);
    }
  }
  function getTabData(win) {
    if (!tabDataMap.has(win)) {
      const initialUrl = win.querySelector('.win-frame')?.src || 'https://www.infodose.com.br/splash';
      const tabs = [{ id: 'tab-' + Date.now(), url: initialUrl, title: 'Nova Aba', fav: false }];
      const activeId = tabs[0].id;
      tabDataMap.set(win, { tabs, activeId });
    }
    return tabDataMap.get(win);
  }
  function saveTabs(win) {
    const data = tabDataMap.get(win);
    if (!data || !win?.id) return;
    try {
      localStorage.setItem('dual_tabs_' + win.id, JSON.stringify(data));
    } catch (_) {}
    // Contrato observável: Session Window é dona das abas; State Core
    // recebe o evento e persiste o snapshot global sem reler cliques da UI.
    try {
      window.dispatchEvent(new CustomEvent('ifsw:tabs-change', {
        detail: {
          sessionId: win.id,
          activeId: data.activeId,
          tabs: data.tabs.map(tab => ({ ...tab }))
        }
      }));
    } catch (_) {}
  }
  function loadTabs(win) {
    try {
      const raw = localStorage.getItem('dual_tabs_' + win.id);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.tabs && data.tabs.length) {
          tabDataMap.set(win, data);
          return true;
        }
      }
    } catch (_) {}
    return false;
  }
  function getActiveTab(win) {
    const data = tabDataMap.get(win);
    if (!data) return null;
    return data.tabs.find(t => t.id === data.activeId) || data.tabs[0] || null;
  }
  function setActiveTab(win, tabId) {
    const data = tabDataMap.get(win);
    if (!data) return;
    const exists = data.tabs.some(t => t.id === tabId);
    if (!exists) return;
    data.activeId = tabId;
    saveTabs(win);
    renderTabCounter(win);
    syncGlobalHeader();
    const frame = win.querySelector('.win-frame');
    const tab = getActiveTab(win);
    if (frame && tab) {
      frame.src = tab.url || 'about:blank';
    }
  }
  function addTab(win, url = '') {
    const data = tabDataMap.get(win);
    if (!data) return;
    const newTab = {
      id: 'tab-' + Date.now(),
      url: url || 'https://www.infodose.com.br/splash',
      title: url ? url.replace(/^https?:\/\//, '').split('/')[0] : 'Nova Aba',
      fav: false
    };
    data.tabs.push(newTab);
    data.activeId = newTab.id;
    saveTabs(win);
    renderTabCounter(win);
    syncGlobalHeader();
    const frame = win.querySelector('.win-frame');
    if (frame) frame.src = newTab.url;
    closeTabSwitcher();
  }
  function removeTab(win, tabId) {
    const data = tabDataMap.get(win);
    if (!data || data.tabs.length <= 1) return;
    const index = data.tabs.findIndex(t => t.id === tabId);
    if (index === -1) return;
    data.tabs.splice(index, 1);
    if (data.activeId === tabId) {
      data.activeId = data.tabs[Math.min(index, data.tabs.length - 1)].id;
    }
    saveTabs(win);
    renderTabCounter(win);
    syncGlobalHeader();
    const frame = win.querySelector('.win-frame');
    const active = getActiveTab(win);
    if (frame && active) frame.src = active.url;
    if (document.getElementById('tabSwitcherOverlay').classList.contains('open')) {
      renderTabSwitcher(win);
    }
  }
  function updateTabUrl(win, tabId, newUrl) {
    const data = tabDataMap.get(win);
    if (!data) return;
    const tab = data.tabs.find(t => t.id === tabId);
    if (!tab) return;
    tab.url = newUrl;
    tab.title = newUrl.replace(/^https?:\/\//, '').split('/')[0] || 'Nova Aba';
    saveTabs(win);
    syncGlobalHeader();
    if (data.activeId === tabId) {
      const frame = win.querySelector('.win-frame');
      if (frame) frame.src = newUrl;
    }
    if (document.getElementById('tabSwitcherOverlay').classList.contains('open')) {
      renderTabSwitcher(win);
    }
  }
  function toggleFav(win, tabId) {
    const data = tabDataMap.get(win);
    if (!data) return;
    const tab = data.tabs.find(t => t.id === tabId);
    if (!tab) return;
    tab.fav = !tab.fav;
    saveTabs(win);
    if (document.getElementById('tabSwitcherOverlay').classList.contains('open')) {
      renderTabSwitcher(win);
    }
  }
  function renderTabCounter(win) {
    const data = tabDataMap.get(win);
    if (!data) return;
    const btn = win.querySelector('.tab-counter');
    if (btn) btn.textContent = data.tabs.length;
  }
  let currentSwitcherWin = null;
  function openTabSwitcher(win) {
    currentSwitcherWin = win;
    document.getElementById('tabNewComposer')?.classList.remove('open');
    const overlay = document.getElementById('tabSwitcherOverlay');
    const title = document.getElementById('tabSwitcherTitle');
    title.textContent = 'Abas — ' + (win.querySelector('.win-title')?.textContent || 'janela');
    renderTabSwitcher(win);
    overlay.classList.add('open');
    overlay.onclick = function(e) {
      if (e.target === overlay) closeTabSwitcher();
    };
  }
  function closeTabSwitcher() {
    document.getElementById('tabSwitcherOverlay').classList.remove('open');
    currentSwitcherWin = null;
  }
  function renderTabSwitcher(win) {
    const grid = document.getElementById('tabGrid');
    const data = tabDataMap.get(win);
    if (!data) {
      grid.innerHTML = `<div class="tab-empty"><div class="tab-empty-icon">◌</div><div class="tab-empty-title">Nenhuma aba</div><div class="tab-empty-text">Abra uma nova aba para começar.</div></div>`;
      return;
    }
    grid.innerHTML = '';
    data.tabs.forEach(tab => {
      const card = document.createElement('div');
      card.className = 'tab-card' + (tab.id === data.activeId ? ' active' : '');
      card.dataset.tabId = tab.id;
      card.innerHTML = `
        <div class="tab-card-inner">
          <div class="tab-card-main">
            <div class="tab-card-head">
              <div class="tab-favicon">${tab.favicon || '◉'}</div>
              <div class="tab-card-info">
                <div class="tab-title">${tab.title || 'Nova Aba'}</div>
                <div class="tab-url">${tab.url || ''}</div>
              </div>
            </div>
            <div class="tab-status">${tab.id === data.activeId ? '<span class="tab-active-dot"></span> Ativa' : ''}</div>
          </div>
          <div class="tab-card-actions">
            <button type="button" class="tab-action tab-fav ${tab.fav ? 'active' : ''}" data-tabid="${tab.id}" title="${tab.fav ? 'Remover favorito' : 'Favoritar aba'}" aria-label="${tab.fav ? 'Remover favorito' : 'Favoritar aba'}">${tab.fav ? '★' : '☆'}</button>
            <button type="button" class="tab-action tab-copy" data-tabid="${tab.id}" title="Copiar link" aria-label="Copiar link">⧉</button>
            <button type="button" class="tab-action tab-close" data-tabid="${tab.id}" title="Fechar aba" aria-label="Fechar aba">×</button>
          </div>
        </div>
      `;
      card.addEventListener('click', function(e) {
        if (e.target.closest('.tab-close') || e.target.closest('.tab-fav') || e.target.closest('.tab-copy')) return;
        setActiveTab(win, tab.id);
        closeTabSwitcher();
      });
      const closeBtn = card.querySelector('.tab-close');
      closeBtn.addEventListener('click', function(e) {
        e.preventDefault(); e.stopPropagation();
        removeTab(win, tab.id);
      });
      const favBtn = card.querySelector('.tab-fav');
      favBtn.addEventListener('click', function(e) {
        e.preventDefault(); e.stopPropagation();
        toggleFav(win, tab.id);
      });
      card.querySelector('.tab-copy')?.addEventListener('click', async function(e) {
        e.preventDefault(); e.stopPropagation();
        await copyTabUrl(tab.url || '');
        this.textContent = '✓';
        setTimeout(() => { if (this.isConnected) this.textContent = '⧉'; }, 900);
      });
      grid.appendChild(card);
    });
  }
  async function copyTabUrl(url) {
    if (!url) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(url);
      else {
        const area = document.createElement('textarea');
        area.value = url; area.style.position = 'fixed'; area.style.opacity = '0';
        document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove();
      }
      window.dispatchEvent(new CustomEvent('dual:toast', { detail: { message: 'Link copiado' } }));
    } catch (_) {}
  }
  function collectQuickLinks(ownerWin) {
    const map = new Map();
    document.querySelectorAll('.session-window:not(.tab-switcher-overlay)').forEach(session => {
      try {
        const raw = localStorage.getItem('dual_tabs_' + session.id);
        const saved = raw ? JSON.parse(raw) : null;
        (saved?.tabs || []).forEach(tab => {
          if (!tab?.url) return;
          const key = tab.url.trim();
          if (!key) return;
          const old = map.get(key) || {};
          map.set(key, { url:key, title:tab.title || key.replace(/^https?:\/\//,'').split('/')[0], fav:!!(old.fav || tab.fav), current:session === ownerWin && saved.activeId === tab.id });
        });
      } catch (_) {}
    });
    return [...map.values()].sort((a,b) => Number(b.fav)-Number(a.fav) || Number(b.current)-Number(a.current));
  }
  function renderQuickLinks(win) {
    const host = document.getElementById('tabQuickLinks');
    if (!host) return;
    const links = collectQuickLinks(win);
    host.innerHTML = '';
    if (!links.length) {
      host.innerHTML = '<div class="tab-quick-empty">Ainda não há links salvos em outras abas. Você pode colar um endereço acima.</div>';
      return;
    }
    links.slice(0,18).forEach(item => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab-quick-link' + (item.fav ? ' is-fav' : '');
      b.textContent = (item.fav ? '★ ' : '') + item.title;
      b.title = item.url;
      b.addEventListener('click', () => {
        const input = document.getElementById('tabNewUrl');
        if (input) input.value = item.url;
        host.querySelectorAll('.tab-quick-link').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
      });
      host.appendChild(b);
    });
  }
  function openNewTabComposer() {
    if (!currentSwitcherWin) return;
    const composer = document.getElementById('tabNewComposer');
    const input = document.getElementById('tabNewUrl');
    const active = getActiveTab(currentSwitcherWin);
    if (input) input.value = active?.url || 'https://www.infodose.com.br/splash';
    composer?.classList.add('open');
    renderQuickLinks(currentSwitcherWin);
    setTimeout(() => input?.focus(), 80);
  }
  function createTabFromComposer() {
    if (!currentSwitcherWin) return;
    const input = document.getElementById('tabNewUrl');
    let url = (input?.value || '').trim();
    if (!url) return;
    if (!/^(https?:|about:|blob:)/i.test(url)) url = 'https://' + url;
    addTab(currentSwitcherWin, url);
  }

  function syncShell() {
    const maximized = !!document.querySelector('.session-window.maximized:not(.minimized)');
    document.body.classList.toggle('has-maximized', maximized);
    document.body.classList.toggle('ui-immersive', maximized);
  }
  function suspendSession(id) {
    const win = getWin(id);
    if (!win) return;
    const frame = win.querySelector('.win-frame');
    if (!frame) {
      setSessionState(id, SessionState.SUSPENDED);
      return;
    }
    let snapshot = null;
    try {
      const doc = frame.contentDocument;
      if (doc) snapshot = doc.documentElement.outerHTML;
    } catch (_) {}
    sessionStore.set(id, { url: frame.src, snapshot });
    frame.remove();
    win.dataset.suspended = 'true';
    win.classList.add('suspended');
    setSessionState(id, SessionState.SUSPENDED);
    if (!suspendedQueue.includes(id)) suspendedQueue.push(id);
    while (suspendedQueue.length > MAX_SUSPENDED) {
      const oldest = suspendedQueue.shift();
      destroySession(oldest);
    }
  }
  function restoreSession(id) {
    const win = getWin(id);
    if (!win) return;
    const data = sessionStore.get(id);
    if (!data) {
      setSessionState(id, SessionState.ACTIVE);
      return;
    }
    enforceActiveBudget(id);
    setSessionState(id, SessionState.LOADING);
    const frame = document.createElement('iframe');
    frame.className = 'win-frame';
    frame.dataset.runtime = 'nav';
    if (data.snapshot) {
      frame.srcdoc = data.snapshot;
    } else {
      frame.src = data.url || 'https://www.infodose.com.br/splash';
    }
    frame.addEventListener('load', () => setSessionState(id, SessionState.ACTIVE), { once: true });
    win.appendChild(frame);
    win.dataset.suspended = 'false';
    win.classList.remove('suspended');
    sessionStore.delete(id);
    const index = suspendedQueue.indexOf(id);
    if (index !== -1) suspendedQueue.splice(index, 1);
  }
  function toggleCollapse(id) {
    const win = getWin(id); if (!win) return;
    if (isMaximized(win)) { win.classList.remove('maximized'); win.style.zIndex = ''; syncShell(); }
    win.classList.toggle('collapsed'); win.classList.remove('peeked');
    if (win.classList.contains('collapsed') && win.dataset.suspended === 'true') restoreSession(id);
    bringToFront(win); syncShell();
  }
  function togglePeek(id) {
    const win = getWin(id); if (!win) return;
    if (isMaximized(win)) { win.classList.remove('maximized'); win.style.zIndex = ''; syncShell(); }
    win.classList.toggle('peeked');
    if (win.classList.contains('peeked')) {
      win.classList.remove('collapsed');
      if (win.dataset.suspended === 'true') restoreSession(id);
    }
    bringToFront(win); syncShell();
  }
  function maximizeWindow(id) {
    const win = getWin(id); if (!win) return;
    if (isMaximized(win)) {
      win.classList.remove('maximized'); win.style.zIndex = '';
      if (win.dataset.suspended === 'true') restoreSession(id);
      bringToFront(win); syncShell(); return;
    }
    win.classList.remove('collapsed','peeked','minimized','header-hidden','resizing');
    ['top','left','right','bottom','width','height','maxWidth','maxHeight'].forEach(p => win.style[p] = '');
    if (win.dataset.suspended === 'true') restoreSession(id);
    win.classList.add('maximized'); win.style.zIndex = '94000';
    bringToFront(win); syncShell();
  }
  function minimizeWindow(id) {
    const win = getWin(id); if (!win) return;
    timers.delete(id);
    win.classList.remove('maximized','collapsed','peeked','header-hidden','resizing');
    syncShell();
    suspendSession(id);
    win.classList.add('minimized');
    document.getElementById('dock-' + id)?.remove();
    const bubble = document.createElement('button');
    bubble.type = 'button'; bubble.className = 'dock-bubble'; bubble.id = 'dock-' + id;
    bubble.title = 'Restaurar janela'; bubble.setAttribute('aria-label', 'Restaurar janela');
    bubble.textContent = '۞';
    bubble.addEventListener('click', function(e) {
      e.preventDefault(); e.stopPropagation();
      win.classList.remove('minimized');
      if (win.dataset.suspended === 'true') restoreSession(id);
      bringToFront(win);
      requestAnimationFrame(() => { bringToFront(win); syncShell(); });
      bubble.remove();
    });
    dock?.appendChild(bubble);
    syncShell();
  }
  function closeWindow(id) { destroySession(id); }
  function destroySession(id) {
    const win = getWin(id);
    setSessionState(id, SessionState.CLOSED);
    document.getElementById('dock-' + id)?.remove();
    win?.remove();
    sessionStore.delete(id);
    const index = suspendedQueue.indexOf(id);
    if (index !== -1) suspendedQueue.splice(index, 1);
    tabDataMap.delete(win);
    syncShell();
    if (activeWindow === win) setActiveWindow(null);
  }
  function handleHeaderClick(e, id) {
    if (e.target.closest('.win-controls') || e.target.closest('button') || e.target.closest('input') || e.target.closest('.win-navrow')) return;
    const win = getWin(id); if (!win) return;
    bringToFront(win);
    const old = timers.get(id);
    if (old) { clearTimeout(old); timers.delete(id); maximizeWindow(id); return; }
    const timer = setTimeout(() => { timers.delete(id); togglePeek(id); }, 250);
    timers.set(id, timer);
  }
  function makeResizeHandles(win) {
    if (win.dataset.resizeReady === '1') return;
    win.dataset.resizeReady = '1';
    const hy = document.createElement('div'); hy.className = 'resize-handle resize-y';
    const hx = document.createElement('div'); hx.className = 'resize-handle resize-x';
    const hc = document.createElement('div'); hc.className = 'resize-handle resize-corner';
    win.append(hy, hx, hc);
    bindResizeY(win, hy);
    bindResizeX(win, hx);
    bindResizeCorner(win, hc);
  }
  function freeFromMaximize(win, rect) {
    if (isMaximized(win)) {
      win.classList.remove('maximized');
      win.style.position = 'fixed';
      win.style.left = Math.max(0, rect.left) + 'px';
      win.style.top = Math.max(0, rect.top) + 'px';
      win.style.right = 'auto';
      win.style.bottom = 'auto';
      win.style.width = Math.min(rect.width, window.innerWidth) + 'px';
      win.style.height = Math.min(rect.height, window.innerHeight) + 'px';
      win.style.maxWidth = 'none'; win.style.maxHeight = 'none';
      if (win.dataset.suspended === 'true') restoreSession(win.id);
    }
    win.classList.remove('collapsed','peeked');
    win.classList.add('resizing');
    syncShell();
  }
  function finishResize(win) { win.classList.remove('resizing'); syncShell(); }
  function bindResizeY(win, handle) {
    let active = false, pointerId = null, startY = 0, startH = 0;
    handle.addEventListener('pointerdown', function(e) {
      if (e.button != null && e.button !== 0) return;
      const rect = win.getBoundingClientRect();
      active = true; pointerId = e.pointerId;
      startY = e.clientY; startH = rect.height;
      freeFromMaximize(win, rect);
      handle.setPointerCapture?.(pointerId);
      e.preventDefault();
      const move = ev => {
        if (!active || ev.pointerId !== pointerId) return;
        ev.preventDefault();
        const next = Math.max(44, Math.min(window.innerHeight, startH + (ev.clientY - startY)));
        win.style.height = next + 'px';
      };
      const up = ev => {
        if (ev && ev.pointerId !== pointerId) return;
        active = false;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        finishResize(win);
      };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }, { passive: false });
  }
  function bindResizeX(win, handle) {
    let active = false, pointerId = null, startX = 0, startW = 0;
    handle.addEventListener('pointerdown', function(e) {
      if (e.button != null && e.button !== 0) return;
      const rect = win.getBoundingClientRect();
      active = true; pointerId = e.pointerId;
      startX = e.clientX; startW = rect.width;
      freeFromMaximize(win, rect);
      handle.setPointerCapture?.(pointerId);
      e.preventDefault();
      const move = ev => {
        if (!active || ev.pointerId !== pointerId) return;
        ev.preventDefault();
        const next = Math.max(280, Math.min(window.innerWidth, startW + (ev.clientX - startX)));
        win.style.width = next + 'px';
      };
      const up = ev => {
        if (ev && ev.pointerId !== pointerId) return;
        active = false;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        finishResize(win);
      };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }, { passive: false });
  }
  function bindResizeCorner(win, handle) {
    let active = false, pointerId = null, startX = 0, startY = 0, startW = 0, startH = 0;
    handle.addEventListener('pointerdown', function(e) {
      if (e.button != null && e.button !== 0) return;
      const rect = win.getBoundingClientRect();
      active = true; pointerId = e.pointerId;
      startX = e.clientX; startY = e.clientY;
      startW = rect.width; startH = rect.height;
      freeFromMaximize(win, rect);
      handle.setPointerCapture?.(pointerId);
      e.preventDefault();
      const move = ev => {
        if (!active || ev.pointerId !== pointerId) return;
        ev.preventDefault();
        const width = Math.max(280, Math.min(window.innerWidth, startW + (ev.clientX - startX)));
        const height = Math.max(44, Math.min(window.innerHeight, startH + (ev.clientY - startY)));
        win.style.width = width + 'px'; win.style.height = height + 'px';
      };
      const up = ev => {
        if (ev && ev.pointerId !== pointerId) return;
        active = false;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        finishResize(win);
      };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }, { passive: false });
  }
  function wireSession(win) {
    if (!win || win.dataset.wired === '1') return;
    win.dataset.wired = '1';
    win.addEventListener('pointerdown', () => touchSession(win.id), { passive: true });
    if (!loadTabs(win)) {
      const frame = win.querySelector('.win-frame');
      const src = frame ? frame.src : 'https://www.infodose.com.br/splash';
      const tabs = [{ id: 'tab-' + Date.now(), url: src, title: src.replace(/^https?:\/\//, '').split('/')[0] || 'Nova Aba', fav: false }];
      tabDataMap.set(win, { tabs, activeId: tabs[0].id });
      saveTabs(win);
    }
    renderTabCounter(win);
    makeResizeHandles(win);
    const header = $('.win-hdr', win);
    header?.addEventListener('click', e => handleHeaderClick(e, win.id));
    const controls = $('.win-controls', win);
    controls?.addEventListener('click', function(e) {
      e.preventDefault(); e.stopPropagation();
      const btn = e.target.closest('button');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'collapse') toggleCollapse(win.id);
      else if (action === 'maximize') maximizeWindow(win.id);
      else if (action === 'minimize') minimizeWindow(win.id);
      else if (action === 'close') closeWindow(win.id);
      else if (action === 'tab-switcher') openTabSwitcher(win);
    });
    const input = $('.win-urlbar', win);
    const go = $('.win-go-btn', win);
    go?.addEventListener('click', function(e) {
      e.preventDefault(); e.stopPropagation();
      if (!input) return;
      let url = input.value.trim();
      if (!url) return;
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      const activeTab = getActiveTab(win);
      if (activeTab) updateTabUrl(win, activeTab.id, url);
      input.value = url;
    });
    input?.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') { e.stopPropagation(); go?.click(); }
    });
    const frame = win.querySelector('.win-frame');
    frame?.addEventListener('load', function() {
      try {
        const doc = this.contentDocument;
        if (doc && doc.title) {
          const data = tabDataMap.get(win);
          const active = getActiveTab(win);
          if (active) { active.title = doc.title; saveTabs(win); }
        }
      } catch (_) {}
      if (this.src) {
        const data = tabDataMap.get(win);
        const active = getActiveTab(win);
        if (active && active.url !== this.src) { active.url = this.src; saveTabs(win); }
        const localInput = win.querySelector('.win-urlbar');
        if (localInput) localInput.value = this.src;
        syncGlobalHeader();
      }
    });
    frame?.addEventListener('click', function() {
      if (!win.classList.contains('maximized')) bringToFront(win);
    });
    const active = getActiveTab(win);
    if (frame && active && frame.src !== active.url) frame.src = active.url;
    if (frame && active) {
      const localInput = win.querySelector('.win-urlbar');
      if (localInput) localInput.value = active.url;
    }
    if (!activeWindow) setActiveWindow(win);
    const hdr = win.querySelector('.win-hdr');
    if (hdr) {
      const badge = document.createElement('span');
      badge.className = 'state-badge';
      badge.textContent = '●';
      hdr.appendChild(badge);
      const observer = new MutationObserver(() => {
        const state = win.dataset.state || 'created';
        const colors = {
          active: '#39ffb6',
          loading: '#00e5ff',
          idle: '#ffd700',
          suspended: '#ff6b6b',
          created: '#aaa',
          closed: '#555'
        };
        const labels = {
          active: 'ATIVO',
          loading: 'CARREGANDO',
          idle: 'OCIOSO',
          suspended: 'SUSPENSO',
          created: 'CRIADO',
          closed: 'FECHADO'
        };
        badge.textContent = `●`;
        badge.style.color = colors[state] || '#aaa';
        badge.style.background = colors[state] + '33';
      });
      observer.observe(win, { attributes: true, attributeFilter: ['data-state'] });
      observer.takeRecords();
    }
  }
  function createSessionWindow({ title = '//', src = 'https://www.infodose.com.br' } = {}) {
    const id = 'session-' + Date.now() + '-' + counter++;
    const win = document.createElement('section');
    win.className = 'session-window peeked';
    win.id = id;
    win.innerHTML = `
      <div class="win-hdr">
        <div class="win-controls">
          <button type="button" data-action="collapse" title="Colapsar" aria-label="Colapsar">−</button>
          <button type="button" data-action="tab-switcher" class="tab-counter">1</button>
          <button type="button" data-action="maximize" title="Maximizar" aria-label="Maximizar">⛶</button>
          <button type="button" data-action="minimize" title="Minimizar" aria-label="Minimizar">۞</button>
          <button type="button" data-action="close" title="Fechar" aria-label="Fechar">×</button>
        </div>
        <div class="win-navrow" style="flex:2;min-width:0;pointer-events:auto;">
          <input class="win-urlbar" type="text" value="${src}" placeholder="Digite uma URL..." spellcheck="false" autocomplete="off">
          <button class="win-go-btn" type="button">Go</button>
        </div>
      </div>
      <iframe class="win-frame" data-runtime="nav" src="${src}"></iframe>
    `;
    stackWrap.appendChild(win);
    setSessionState(id, SessionState.CREATED);
    enforceActiveBudget(id);
    setSessionState(id, SessionState.LOADING);
    const newFrame = win.querySelector('.win-frame');
    newFrame?.addEventListener('load', () => setSessionState(id, SessionState.ACTIVE), { once: true });
    wireSession(win);
    bringToFront(win);
    return id;
  }

  const navInput = document.getElementById('urlInputNav');
  const goNavBtn = document.getElementById('goNavBtn');
  const globalTabBtn = document.getElementById('globalTabBtn');
  const globalNewTabBtn = document.getElementById('globalNewTabBtn');
  function applyGlobalUrl() {
    if (!navInput || !activeWindow) return;
    let url = navInput.value.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    const activeTab = getActiveTab(activeWindow);
    if (activeTab) updateTabUrl(activeWindow, activeTab.id, url);
    navInput.value = url;
  }
  navInput?.addEventListener('keydown', e => { if (e.key === 'Enter') applyGlobalUrl(); });
  goNavBtn?.addEventListener('click', applyGlobalUrl);
  // Abas globais da janela ativa
  globalTabBtn?.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!activeWindow) return;
    openTabSwitcher(activeWindow);
  });
  // Nova aba pela barra global
  globalNewTabBtn?.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!activeWindow) return;
    openTabSwitcher(activeWindow);
    // Reutiliza o compositor original de novas abas
    requestAnimationFrame(() => {
      document.getElementById('newTabBtn')?.click();
    });
  });
  document.getElementById('newTabBtn')?.addEventListener('click', function() {
    openNewTabComposer();
  });
  document.getElementById('tabCreateConfirm')?.addEventListener('click', createTabFromComposer);
  document.getElementById('tabNewUrl')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); createTabFromComposer(); }
  });
  document.getElementById('closeTabSwitcher')?.addEventListener('click', closeTabSwitcher);
  document.getElementById('openKobBtn')?.addEventListener('click', () => createSessionWindow());
  const HEADER = document.getElementById('main-header');
  const MAIN = document.getElementById('main-content');
  HEADER?.addEventListener('click', e => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.win-navrow') || e.target.closest('.theme-dot')) return;
    MAIN?.classList.toggle('hidden');
    const collapsed = MAIN?.classList.contains('hidden');
    HEADER.classList.toggle('is-collapsed', collapsed);
    window.dispatchEvent(new CustomEvent('dual:content-collapse', { detail: { collapsed } }));
  });
  let lastScrollY = window.scrollY, ticking = false;
  const SCROLL_THRESHOLD = 8;
  function updateHeader() {
    if (!HEADER) return;
    const current = window.scrollY;
    if (current <= 10) { HEADER.classList.remove('header-hidden'); HEADER.classList.add('header-visible'); lastScrollY = current; ticking = false; return; }
    if (current > lastScrollY + SCROLL_THRESHOLD) {
      HEADER.classList.remove('header-visible'); HEADER.classList.add('header-hidden');
    } else if (current < lastScrollY - SCROLL_THRESHOLD) {
      HEADER.classList.remove('header-hidden'); HEADER.classList.add('header-visible');
    }
    lastScrollY = current; ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updateHeader); ticking = true; } }, { passive: true });
  $$('.session-window').forEach(win => {
    wireSession(win);
    const hasFrame = !!win.querySelector('.win-frame');
    setSessionState(win.id, hasFrame ? SessionState.ACTIVE : SessionState.CREATED);
    if (!activeWindow) setActiveWindow(win);
  });
  syncGlobalHeader();
  syncShell();
  window.createSessionWindow = createSessionWindow;
  window.togglePeek = togglePeek;
  window.toggleCollapse = toggleCollapse;
  window.maximizeWindow = maximizeWindow;
  window.minimizeWindow = minimizeWindow;
  window.closeWindow = closeWindow;
  window.syncShellMode = syncShell;

  // Bridge público para o SW Persist adotar sessões reconstruídas.
  // Reutiliza wireSession original: carrega dual_tabs_<id> no WeakMap
  // e mantém cada Tab Switcher associado à sua própria Session Window.
  window.__wireSessionAdopt = function () {
    $$('.session-window:not(.tab-switcher-overlay)').forEach(win => {
      if (!win.id) return;
      wireSession(win);
      const hasFrame = !!win.querySelector('.win-frame');
      if (!sessionMeta.has(win.id)) {
        setSessionState(win.id, hasFrame ? SessionState.ACTIVE : SessionState.SUSPENDED);
      }
      if (!activeWindow && hasFrame) setActiveWindow(win);
    });
    syncGlobalHeader();
    syncShell();
  };
  window.IFSWTabs = Object.freeze({
    version: '1.1.0-tabs-contract',
    openSwitcher: win => openTabSwitcher(win),
    closeSwitcher: closeTabSwitcher,
    getActiveWindow: () => activeWindow,
    getSnapshot: win => {
      if (!win) return null;
      const data = tabDataMap.get(win);
      return data ? { sessionId: win.id, activeId: data.activeId, tabs: data.tabs.map(tab => ({ ...tab })) } : null;
    },
    getActiveTab: win => win ? getActiveTab(win) : (activeWindow ? getActiveTab(activeWindow) : null),
    setActive: (win, tabId) => setActiveTab(win, tabId),
    add: (win, url) => addTab(win, url || ''),
    remove: (win, tabId) => removeTab(win, tabId),
    toggleFavorite: (win, tabId) => toggleFav(win, tabId),
    updateUrl: (win, tabId, url) => updateTabUrl(win, tabId, url)
  });

  console.log('🚀 Almasliber OS — Core com Abas, Snapshot e Badge de Estado (corrigido) carregado. u-base: ' + getComputedStyle(document.documentElement).getPropertyValue('--u-base'));
})();

// ===== SCRIPT 2 / 3 =====
/* ═══════════════════════════════════════════════════════════════
   u-base persistence — salva e restaura --u-base no localStorage
   ─ Colar DEPOIS do core, ANTES de </body>
   ─ Chave: 'u_base_value'
   ─ Valor: número em px (ex.: 14, 10.5)
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const LS_KEY = 'u_base_value';
  const ROOT = document.documentElement;

  /* ─────────── 1) RESTAURA ANTES DO PRIMEIRO PAINT ───────────
     Roda o mais cedo possível. Se houver valor salvo, aplica
     inline (sobrescreve o clamp). Se não, remove inline (clamp age). */
  function restore() {
    let v = null;
    try { v = localStorage.getItem(LS_KEY); } catch (_) {}
    if (v != null && v !== '' && !Number.isNaN(parseFloat(v))) {
      ROOT.style.setProperty('--u-base', parseFloat(v) + 'px');
    } else {
      ROOT.style.removeProperty('--u-base');
    }
  }

  /* ─────────── 2) SALVA O VALOR ATUAL DO SLIDER ─────────── */
  function save(value) {
    const v = (value != null ? value : readSlider());
    if (v == null || Number.isNaN(v)) return;
    try { localStorage.setItem(LS_KEY, String(v)); } catch (_) {}
  }

  function readSlider() {
    const input = document.querySelector('.scale-slider');
    if (!input) return null;
    const v = parseFloat(input.value);
    return Number.isNaN(v) ? null : v;
  }

  /* ─────────── 3) SINCRONIZA O SLIDER COM O VALOR SALVO ───────────
     Se restauramos `14px`, o slider precisa mostrar 14 (não 10).
     Isso roda quando o slider já existe no DOM. */
  function syncSliderToRestored() {
    const input = document.querySelector('.scale-slider');
    if (!input) return;
    let v = null;
    try { v = localStorage.getItem(LS_KEY); } catch (_) {}
    if (v != null && v !== '' && !Number.isNaN(parseFloat(v))) {
      input.value = String(parseFloat(v));
    }
    /* liga listeners de salvamento */
    if (input.dataset.ubaseWired === '1') return;
    input.dataset.ubaseWired = '1';
    input.addEventListener('input', function () { save(this.value); });
    input.addEventListener('change', function () { save(this.value); });
    /* duplo clique = reset para o clamp */
    input.addEventListener('dblclick', function () {
      try { localStorage.removeItem(LS_KEY); } catch (_) {}
      ROOT.style.removeProperty('--u-base');
      /* re-sincroniza o slider com o valor efetivo do clamp */
      requestAnimationFrame(() => {
        const effective = parseFloat(getComputedStyle(ROOT).getPropertyValue('--u-base'));
        if (!Number.isNaN(effective)) this.value = String(effective);
      });
    });
  }

  /* ─────────── 4) BOOT ─────────── */
  /* Restaura IMEDIATAMENTE (o <script> já está no fim do body,
     então a página está parseada — dá pra aplicar antes do primeiro paint). */
  restore();

  /* Sincroniza o slider + listeners quando o DOM estiver pronto.
     Como o <script> está no fim do body, o DOM já existe; mas
     garantimos via rAF para evitar corrida com o core. */
  requestAnimationFrame(() => {
    syncSliderToRestored();
    save(); // se estiver vazio e o slider estiver em 10, salva 10 (opcional, idempotente)
  });

  /* Rede de segurança: salva no unload / aba escondida */
  window.addEventListener('beforeunload', () => save());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });

  /* API mínima (opcional, útil no console) */
  window.UBaseStore = {
    get() { try { return parseFloat(localStorage.getItem(LS_KEY)); } catch (_) { return NaN; } },
    set(v) { save(v); ROOT.style.setProperty('--u-base', parseFloat(v) + 'px'); syncSliderToRestored(); },
    clear() {
      try { localStorage.removeItem(LS_KEY); } catch (_) {}
      ROOT.style.removeProperty('--u-base');
    }
  };
})();

// ===== SCRIPT 3 / 3 =====
/* ═══════════════════════════════════════════════════════════════════
   iFSw — PERSIST + AUDIO-GUARD  (override de fechamento)
   ─ Colar DEPOIS do core e do u-base-store, ANTES de </body>
   ─
   FUNÇÕES:
   1) Persiste session-window (URL, tabs, classe, posição, audio-state)
      em localStorage['dual_sessions_v1']
   2) Restaura no load (recria as que faltam, re-aquece o core)
   3) Detecta áudio tocando (postMessage + mediaSession + atributo)
   4) Impede idle/suspend/minimize-dock de matar áudio ativo
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';
  if (global.__IFSW_PERSIST_AUDIO__) return;
  global.__IFSW_PERSIST_AUDIO__ = true;

  /* ─────────── CONFIG ─────────── */
  const LS_SESSIONS   = 'dual_sessions_v1';
  const LS_TABS_PFX   = 'dual_tabs_';
  const SESSION_SEL   = '.session-window:not(.tab-switcher-overlay)';
  const INITIAL_ID    = 'session-iframe';
  const SAVE_DEBOUNCE = 250;
  const AUDIO_POLL_MS = 2000;   // fallback de poll (mediaSession)
  const AUDIO_STALE_MS = 8000;  // se não receber update por 8s, considera parado (evita "grudar" true)

  /* ─────────── ESTADO ─────────── */
  // Mapa: id → { playing: bool, source: 'postMessage'|'mediaSession'|'attr', at: ts }
  const audioState = new Map();
  const stack = document.getElementById('stackWrap');

  /* ═══════════════════════════════════════════════════════════
     1) AUDIO DETECTION
     ═══════════════════════════════════════════════════════════ */

  /* 1a) postMessage bridge (recomendado — o app do iframe reporta)
     O iframe manda: window.parent.postMessage({type:'ifsw:media', playing:true}, '*')
     Aqui só associamos ao iframe mais próximo via event.source */
  window.addEventListener('message', function (ev) {
    const d = ev.data;
    if (!d || d.type !== 'ifsw:media') return;
    // identifica a session dona desse iframe
    const iframe = [...document.querySelectorAll('iframe.win-frame')].find(f => f.contentWindow === ev.source);
    if (!iframe) return;
    const win = iframe.closest('.session-window');
    if (!win) return;
    setAudio(win.id, !!d.playing, 'postMessage');
    win.dataset.audio = d.playing ? '1' : '0';
  }, false);

  /* 1b) atributo data-audio="1" — você pode setar manualmente (ex.: via devtools ou se injetar script no app) */
  function readAttr() {
    document.querySelectorAll(SESSION_SEL).forEach(win => {
      if (win.dataset.audio === '1') setAudio(win.id, true, 'attr');
    });
  }

  /* 1c) mediaSession heurístico — o browser expõe metadata global.
     Não sabemos de qual iframe veio, mas se estiver tocando, marcamos
     a session *ativa* (focused/última com pointerdown) como "com áudio".
     É fallback, não confiável sozinho. */
  function readMediaSession() {
    try {
      if (!('mediaSession' in navigator)) return;
      const st = navigator.mediaSession.playbackState; // 'playing' | 'paused' | 'none'
      if (st === 'playing' && global.__lastActiveSessionId) {
        setAudio(global.__lastActiveSessionId, true, 'mediaSession');
      }
    } catch (_) {}
  }

  /* 1d) Áudio do próprio parent (AudioContext global) — cobre se o parent
     também tocar (ex.: TTS do próprio OS via speechSynthesis) */
  function readParentSpeech() {
    try {
      if (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) {
        // marca o parent como "tocando" — não é session, mas impede o idle global
        global.__parentSpeaking = true;
      } else {
        global.__parentSpeaking = false;
      }
    } catch (_) {}
  }

  /* setter central */
  function setAudio(id, playing, source) {
    if (!id) return;
    const prev = audioState.get(id);
    audioState.set(id, { playing: !!playing, source: source || (prev && prev.source) || 'unknown', at: Date.now() });
    // reflete no DOM pra CSS/inspeção
    const win = document.getElementById(id);
    if (win) win.dataset.audio = playing ? '1' : '0';
    // se voltou a tocar, "acorda" a sessão (sai de idle)
    if (playing && win) {
      const st = win.dataset.state;
      if (st === 'idle' && global.SessionLifecycle) global.SessionLifecycle.touch(id);
    }
  }

  function isPlaying(id) {
    const s = audioState.get(id);
    if (!s || !s.playing) return false;
    // stale check — evita "grudar" true se o iframe parou de reportar
    if (Date.now() - s.at > AUDIO_STALE_MS) {
      audioState.set(id, { ...s, playing: false });
      return false;
    }
    return true;
  }

  /* limpa audioState quando a session sai do DOM */
  function pruneAudioState() {
    const alive = new Set([...document.querySelectorAll(SESSION_SEL)].map(w => w.id));
    [...audioState.keys()].forEach(id => { if (!alive.has(id)) audioState.delete(id); });
  }

  /* ═══════════════════════════════════════════════════════════
     2) HOOK NO SessionLifecycle DO CORE
     Impede que sessões com áudio virem IDLE/SUSPENDED.
     O core atual NÃO tem callback público pra isso, mas o
     setInterval dele chama setSessionState(..., 'idle') e
     suspendSession(id). Vamos interceptar via monkey-patch.
     ═══════════════════════════════════════════════════════════ */
  function installAudioGuard() {
    if (!global.SessionLifecycle) return;

    /* 2a) patch em suspend: se tocar áudio, NÃO suspende */
    const _suspend = global.SessionLifecycle.suspend;
    if (typeof _suspend === 'function') {
      global.SessionLifecycle.suspend = function (id) {
        if (isPlaying(id)) {
          console.debug('[audio-guard] suspend bloqueado para', id, '(áudio tocando)');
          return;
        }
        return _suspend.call(this, id);
      };
    }

    /* 2b) patch em touch — sempre permitido (acorda), sem mudança */

    /* 2c) patch no minimizeWindow global (que chama suspendSession) */
    if (typeof global.minimizeWindow === 'function' && !global.minimizeWindow.__audioGuarded) {
      const _min = global.minimizeWindow;
      global.minimizeWindow = function (id) {
        if (isPlaying(id)) {
          // NÃO suspende — só esconde com CSS e joga no dock
          const win = document.getElementById(id);
          if (win) {
            win.classList.add('minimized', 'audio-minimized');
            // esconde mas NÃO remove o iframe — áudio continua
            win.style.position = 'absolute';
            win.style.width = '1px';
            win.style.height = '1px';
            win.style.opacity = '0';
            win.style.pointerEvents = 'none';
            win.style.overflow = 'hidden';
            // registra no dock
            addDockBubble(id);
          }
          return;
        }
        return _min.call(this, id);
      };
      global.minimizeWindow.__audioGuarded = true;
    }

    /* 2d) patch no destroy: mantém o padrão */
  }

  /* bubble de dock "manual" (o core cria um ao minimizar; aqui replicamos
     pra quando o áudio-guard bloqueia o suspend) */
  function addDockBubble(id) {
    const dock = document.getElementById('dock');
    if (!dock) return;
    if (document.getElementById('dock-' + id)) return;
    const bubble = document.createElement('button');
    bubble.type = 'button';
    bubble.className = 'dock-bubble audio-dot';
    bubble.id = 'dock-' + id;
    bubble.title = 'Restaurar janela (áudio ativo)';
    bubble.setAttribute('aria-label', 'Restaurar janela');
    bubble.textContent = '🎵';
    bubble.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      const win = document.getElementById(id);
      if (win) {
        win.classList.remove('minimized', 'audio-minimized');
        win.style.position = '';
        win.style.width = '';
        win.style.height = '';
        win.style.opacity = '';
        win.style.pointerEvents = '';
        win.style.overflow = '';
      }
      bubble.remove();
    });
    dock.appendChild(bubble);
  }

  /* ═══════════════════════════════════════════════════════════
     3) PERSISTÊNCIA DE SESSÕES
     ═══════════════════════════════════════════════════════════ */

  function serialize(win) {
    if (!win || win.id === 'tabSwitcherOverlay') return null;
    const frame = win.querySelector('.win-frame');
    let url = null, srcdoc = null;
    if (frame) {
      if (frame.src && !frame.src.startsWith('about:') && !frame.src.startsWith('blob:')) url = frame.src;
      else if (frame.srcdoc) srcdoc = frame.srcdoc.slice(0, 50000);
    }
    let tabs = null;
    // Prefer the live Session Window API; localStorage remains the
    // compatibility fallback for legacy/restored windows.
    try {
      const live = global.IFSWTabs?.getSnapshot?.(win);
      if (live && Array.isArray(live.tabs) && live.tabs.length) {
        tabs = { tabs: live.tabs, activeId: live.activeId };
      }
    } catch (_) {}
    if (!tabs) {
      try {
        const raw = localStorage.getItem(LS_TABS_PFX + win.id);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.tabs) && parsed.tabs.length) tabs = parsed;
        }
      } catch (_) {}
    }
    if (!tabs) {
      const fallbackUrl = url || 'https://www.infodose.com.br/splash';
      const fallbackTab = {
        id: 'tab-restored-' + win.id,
        url: fallbackUrl,
        title: fallbackUrl.replace(/^https?:\/\//, '').split('/')[0] || 'Nova Aba',
        fav: false
      };
      tabs = { tabs: [fallbackTab], activeId: fallbackTab.id };
      try { localStorage.setItem(LS_TABS_PFX + win.id, JSON.stringify(tabs)); } catch (_) {}
    }
    const cls = [...win.classList].filter(c =>
      ['peeked','collapsed','maximized','minimized','suspended','audio-minimized'].includes(c)
    );
    const stylePos = {};
    ['left','top','right','bottom','width','height','position','opacity','pointerEvents'].forEach(p => {
      if (win.style[p]) stylePos[p] = win.style[p];
    });
    const a = audioState.get(win.id);
    return {
      id: win.id,
      isInitial: win.id === INITIAL_ID,
      url, srcdoc,
      tabs,
      cls,
      state: win.dataset.state || null,
      audio: a ? { playing: a.playing, source: a.source } : null,
      stylePos,
      order: [...stack.children].indexOf(win)
    };
  }

  function saveSessions() {
    if (!stack) return;
    const list = [];
    stack.querySelectorAll(SESSION_SEL).forEach(win => {
      const s = serialize(win);
      if (s) list.push(s);
    });
    try {
      localStorage.setItem(LS_SESSIONS, JSON.stringify(list));
    } catch (e) {
      try {
        const light = list.map(({ srcdoc, ...rest }) => rest);
        localStorage.setItem(LS_SESSIONS, JSON.stringify(light));
        console.warn('[persist] quota — salvando sem srcdoc');
      } catch (_) {}
    }
  }

  let saveTimer = null;
  function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(saveSessions, SAVE_DEBOUNCE); }

  /* reconstrói o HTML de uma session a partir do registro salvo */
  function buildSession(s) {
    const win = document.createElement('section');
    win.className = ['session-window', ...(s.cls || [])].join(' ');
    win.id = s.id;
    if (s.state) win.dataset.state = s.state;
    if (s.audio && s.audio.playing) win.dataset.audio = '1';
    // restaura posição inline (se houver)
    Object.entries(s.stylePos || {}).forEach(([k, v]) => { win.style[k] = v; });

    // tabs (o core lê de localStorage no wire)
    if (s.tabs) {
      try { localStorage.setItem(LS_TABS_PFX + s.id, JSON.stringify(s.tabs)); } catch (_) {}
    }
    const tabsCount = s.tabs && s.tabs.tabs ? s.tabs.tabs.length : 1;
    const activeTab = s.tabs && s.tabs.tabs ? (s.tabs.tabs.find(t => t.id === s.tabs.activeId) || s.tabs.tabs[0]) : null;
    const src = (activeTab && activeTab.url) || s.url || 'https://www.infodose.com.br/splash';

    win.innerHTML = `
      <div class="win-hdr">
        <div class="win-controls">
          <button type="button" data-action="collapse" title="Colapsar" aria-label="Colapsar">−</button>
          <button type="button" data-action="tab-switcher" class="tab-counter">${tabsCount}</button>
          <button type="button" data-action="maximize" title="Maximizar" aria-label="Maximizar">⛶</button>
          <button type="button" data-action="minimize" title="Minimizar" aria-label="Minimizar">۞</button>
          <button type="button" data-action="close" title="Fechar" aria-label="Fechar">×</button>
        </div>
        <div class="win-navrow" style="flex:2;min-width:0;pointer-events:auto;">
          <input class="win-urlbar" type="text" value="${(src || '').replace(/"/g,'&quot;')}" placeholder="Digite uma URL..." spellcheck="false" autocomplete="off">
          <button class="win-go-btn" type="button">Go</button>
        </div>
      </div>
      ${s.srcdoc
        ? `<iframe class="win-frame" data-runtime="nav" srcdoc="${s.srcdoc.replace(/"/g,'&quot;')}"></iframe>`
        : `<iframe class="win-frame" data-runtime="nav" src="${(src || 'about:blank').replace(/"/g,'&quot;')}"></iframe>`}
    `;
    // mantém audioState sincronizado
    if (s.audio && s.audio.playing) {
      setAudio(s.id, true, s.audio.source || 'restored');
    }
    return win;
  }

  function restoreSessions() {
    if (!stack) return;
    let list = [];
    try { list = JSON.parse(localStorage.getItem(LS_SESSIONS) || '[]'); } catch (_) {}
    if (!Array.isArray(list) || !list.length) return;
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    let created = 0;
    list.forEach(s => {
      if (!s || !s.id) return;
      if (s.id === INITIAL_ID) return; // já está no HTML
      if (document.getElementById(s.id)) return;
      const node = buildSession(s);
      stack.appendChild(node);
      created++;
    });

    // Também adota a janela inicial e as reconstruídas. O bridge chama
    // wireSession original, que hidrata o WeakMap por ID de janela.
    adoptSessions();
    scheduleSave();
  }

  /* wire mínimo em sessions restauradas (mesmo contrato do core) */
  function adoptSessions() {
    if (typeof global.__wireSessionAdopt === 'function') return global.__wireSessionAdopt();
    // fallback: liga controles manualmente
    document.querySelectorAll(SESSION_SEL).forEach(win => {
      if (win.dataset.adopted === '1') return;
      if (win.dataset.wired === '1') return;
      win.dataset.adopted = '1';
      wireRestoredSession(win);
    });
  }

  function wireRestoredSession(win) {
    // controles
    win.querySelector('.win-controls')?.addEventListener('click', function (e) {
      const btn = e.target.closest('button'); if (!btn) return;
      const a = btn.dataset.action;
      if (a === 'collapse' && global.toggleCollapse) global.toggleCollapse(win.id);
      else if (a === 'maximize' && global.maximizeWindow) global.maximizeWindow(win.id);
      else if (a === 'minimize' && global.minimizeWindow) global.minimizeWindow(win.id);
      else if (a === 'close' && global.closeWindow) global.closeWindow(win.id);
      else if (a === 'tab-switcher') {
        // Abre o switcher ligado exatamente a esta janela.
        if (global.IFSWTabs?.openSwitcher) global.IFSWTabs.openSwitcher(win);
      }
    });
    // urlbar + go
    const input = win.querySelector('.win-urlbar');
    const go = win.querySelector('.win-go-btn');
    go?.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (!input) return;
      let url = input.value.trim(); if (!url) return;
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      const frame = win.querySelector('.win-frame');
      if (frame) frame.src = url;
      input.value = url;
      // atualiza tab salva
      try {
        const raw = localStorage.getItem(LS_TABS_PFX + win.id);
        if (raw) {
          const d = JSON.parse(raw);
          const idx = d.tabs.findIndex(t => t.id === d.activeId);
          if (idx >= 0) { d.tabs[idx].url = url; d.tabs[idx].title = url.replace(/^https?:\/\//,'').split('/')[0]; localStorage.setItem(LS_TABS_PFX + win.id, JSON.stringify(d)); }
        }
      } catch (_) {}
      scheduleSave();
    });
    input?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); go?.click(); } });
    // touch no pointerdown
    win.addEventListener('pointerdown', () => {
      if (global.SessionLifecycle) global.SessionLifecycle.touch(win.id);
    }, { passive: true });
  }

  /* ═══════════════════════════════════════════════════════════
     4) OBSERVERS / HOOKS
     ═══════════════════════════════════════════════════════════ */

  function observeStack() {
    if (!stack) return;
    const mo = new MutationObserver(() => { scheduleSave(); pruneAudioState(); });
    mo.observe(stack, { childList: true, subtree: true, attributes: true, attributeFilter: ['class','id','data-state','data-audio'] });
  }

  function hookCreateButton() {
    const btn = document.getElementById('openKobBtn');
    if (!btn || btn.dataset.persistHook === '1') return;
    btn.dataset.persistHook = '1';
    btn.addEventListener('click', () => {
      setTimeout(scheduleSave, 300);
      setTimeout(() => { adoptSessions(); readAttr(); }, 400);
    }, { passive: true });
  }

  function hookLastActiveSession() {
    document.addEventListener('pointerdown', function (e) {
      const win = e.target.closest && e.target.closest('.session-window:not(.tab-switcher-overlay)');
      if (win) global.__lastActiveSessionId = win.id;
    }, { passive: true, capture: true });

    // Contrato explícito: o core de abas emite mudança semântica;
    // a persistência global apenas captura o snapshot da Session Window.
    global.addEventListener('ifsw:tabs-change', function (event) {
      const id = event.detail && event.detail.sessionId;
      if (!id || !document.getElementById(id)) return;
      scheduleSave();
    });
  }

  /* ═══════════════════════════════════════════════════════════
     5) BOOT
     ═══════════════════════════════════════════════════════════ */

  function boot() {
    // 1) restaura sessions (após core ter rodado)
    setTimeout(() => {
      restoreSessions();
      adoptSessions();
      setTimeout(saveSessions, 120);
    }, 60);

    // 2) instala guard de áudio (depois do core — pra monkey-patch pegar as refs certas)
    setTimeout(installAudioGuard, 100);

    // 3) observers + hooks
    observeStack();
    hookCreateButton();
    hookLastActiveSession();
    readAttr();

    // 4) poll de fallback (mediaSession + speech + attr)
    setInterval(() => {
      readMediaSession();
      readParentSpeech();
      readAttr();
    }, AUDIO_POLL_MS);

    // 5) salva no unload
    window.addEventListener('beforeunload', saveSessions);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveSessions();
    });

    console.log('%c[persist+audio] override instalado', 'background:#0f0;color:#000;padding:2px 6px;border-radius:4px;font-weight:700');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* ═══════════════════════════════════════════════════════════
     6) API PÚBLICA (pra debug/manual)
     ═══════════════════════════════════════════════════════════ */
  global.IFSWPersist = {
    save: saveSessions,
    restore: restoreSessions,
    clear() { try { localStorage.removeItem(LS_SESSIONS); } catch (_) {} },
    dump() { try { return JSON.parse(localStorage.getItem(LS_SESSIONS) || '[]'); } catch (_) { return []; } },
    /* áudio */
    setAudio(id, playing, source) { setAudio(id, playing, source || 'manual'); },
    isPlaying,
    listAudio() { return [...audioState.entries()].map(([id, v]) => ({ id, ...v })); }
  };
})(window);

/* KODUX SessionWindow State v2 — camada única de compatibilidade */
(function (global, document) {
  'use strict';
  if (global.__KODUX_SESSIONWINDOW_V2__) return;
  global.__KODUX_SESSIONWINDOW_V2__ = true;

  const pendingClicks = new Map();
  const byId = id => id && document.getElementById(id);
  const dispatch = (name, detail) => global.dispatchEvent(new CustomEvent(name, { detail }));
  const modeOf = win => win?.dataset.mode || (win?.classList.contains('mode-fullscreen') ? 'fullscreen' : win?.classList.contains('maximized') ? 'maximized' : 'docked');
  const visibleMax = () => !!document.querySelector('.session-window.maximized:not(.minimized):not(.is-minimized):not(.tab-switcher-overlay)');

  function sync(win, previousMode, source) {
    if (!win) return;
    const mode = modeOf(win);
    win.dataset.mode = mode;
    win.dataset.stateVersion = '2';
    win.classList.toggle('mode-docked', mode === 'docked');
    win.classList.toggle('mode-maximized', mode === 'maximized');
    win.classList.toggle('mode-fullscreen', mode === 'fullscreen');
    win.classList.toggle('maximized', mode === 'maximized' || mode === 'fullscreen');
    win.classList.toggle('is-minimized', win.classList.contains('minimized'));
    document.body.classList.toggle('has-maximized', visibleMax());
    global.syncShellMode?.();
    dispatch('session:mode-change', { id: win.id, mode, previousMode: previousMode || mode, minimized: win.classList.contains('minimized'), restoreMode: win.dataset.restoreMode || null, source: source || 'api' });
  }

  function setDocked(win, source='resize') {
    const previous = modeOf(win);
    win.classList.remove('maximized','mode-maximized','mode-fullscreen');
    win.classList.add('mode-docked');
    win.dataset.mode = 'docked';
    win.style.zIndex = '';
    if (document.fullscreenElement === win) document.exitFullscreen?.().catch?.(()=>{});
    sync(win, previous, source);
  }

  function setMaximized(win, source='resize') {
    const previous = modeOf(win);
    if (win.classList.contains('minimized')) restore(win, source);
    win.classList.remove('minimized','is-minimized','collapsed','peeked','mode-fullscreen');
    win.classList.add('maximized','mode-maximized');
    win.dataset.mode = 'maximized';
    win.dataset.restoreMode = 'maximized';
    ['top','left','right','bottom','width','height','maxWidth','maxHeight'].forEach(k => { win.style[k] = ''; });
    win.style.zIndex = '94000';
    global.bringToFront?.(win);
    sync(win, previous, source);
  }

  async function setFullscreen(win, source='resize-double') {
    const previous = modeOf(win);
    if (win.classList.contains('minimized')) restore(win, source);
    try {
      if (!document.fullscreenElement) await win.requestFullscreen();
      win.classList.remove('minimized','is-minimized','collapsed','peeked');
      win.classList.add('maximized','mode-maximized','mode-fullscreen');
      win.dataset.mode = 'fullscreen';
      win.dataset.restoreMode = 'maximized';
      global.bringToFront?.(win);
      sync(win, previous, source);
    } catch (error) {
      win.classList.remove('mode-fullscreen');
      win.classList.add('maximized','mode-maximized');
      win.dataset.mode = 'maximized';
      sync(win, previous, source);
      dispatch('session:mode-error', { id: win.id, action: 'fullscreen', error: String(error?.message || error) });
    }
  }

  function restore(win, source='dock') {
    if (!win) return;
    const previous = win.classList.contains('minimized') ? 'minimized' : modeOf(win);
    const restoredMode = win.dataset.restoreMode === 'fullscreen' ? 'maximized' : (win.dataset.restoreMode || 'docked');
    win.classList.remove('minimized','is-minimized','audio-minimized','mode-fullscreen');
    win.style.position = ''; win.style.width = ''; win.style.height = ''; win.style.minWidth = ''; win.style.minHeight = '';
    win.style.opacity = ''; win.style.pointerEvents = ''; win.style.overflow = ''; win.style.transform = '';
    if (restoredMode === 'docked') { try { const geometry=JSON.parse(win.dataset.restoreGeometry || '{}'); Object.entries(geometry).forEach(([k,v]) => { win.style[k]=v; }); } catch (_) {} }
    delete win.dataset.restoreGeometry;
    win.classList.remove('maximized','mode-maximized','mode-docked');
    win.dataset.mode = restoredMode;
    if (restoredMode === 'maximized') win.classList.add('maximized','mode-maximized');
    else win.classList.add('mode-docked');
    win.dataset.restoreMode = restoredMode;
    document.getElementById('dock-' + win.id)?.remove();
    if (win.dataset.suspended === 'true') global.SessionLifecycle?.restore?.(win.id);
    global.bringToFront?.(win);
    requestAnimationFrame(() => sync(win, previous, source));
    dispatch('session:restored', { id: win.id, mode: restoredMode });
  }

  function minimize(win, source='control') {
    if (!win || win.classList.contains('minimized')) return;
    const current = modeOf(win);
    const restoreMode = current === 'fullscreen' ? 'maximized' : current;
    const geometry = {}; ['left','top','right','bottom','width','height','position','maxWidth','maxHeight'].forEach(k => { if (win.style[k]) geometry[k] = win.style[k]; });
    win.dataset.restoreGeometry = JSON.stringify(geometry);
    win.dataset.restoreMode = restoreMode;
    if (document.fullscreenElement === win) document.exitFullscreen?.().catch?.(()=>{});
    const original = global.__KODUX_SESSIONWINDOW_BASE_MINIMIZE__;
    if (typeof original === 'function') original.call(global, win.id);
    win.classList.remove('maximized','mode-maximized','mode-fullscreen','collapsed','peeked','resizing');
    win.classList.add('minimized','is-minimized');
    win.dataset.mode = restoreMode;
    document.getElementById('dock-' + win.id)?.addEventListener('click', function(ev) {
      ev.preventDefault(); ev.stopImmediatePropagation(); restore(win, 'dock');
    }, { capture:true, once:true });
    sync(win, current, source);
    dispatch('session:minimized', { id: win.id, restoreMode, reason: source });
  }

  function resizeAction(win, isDouble, source='resize-control') {
    if (!win || win.classList.contains('minimized')) return;
    const mode = modeOf(win);
    if (!isDouble) {
      if (mode === 'maximized') setDocked(win, source);
      else if (mode === 'fullscreen') {
        document.exitFullscreen?.().then(() => setMaximized(win, source)).catch(() => setMaximized(win, source));
      } else setMaximized(win, source);
      return;
    }
    if (mode === 'maximized') { setFullscreen(win, source); return; }
    if (mode === 'fullscreen') {
      document.exitFullscreen?.().then(() => setDocked(win, source)).catch(() => setDocked(win, source));
      return;
    }
    setMaximized(win, source);
  }

  // Mantém os aliases públicos antigos e aplica a captura de modo antes do core legado.
  if (typeof global.minimizeWindow === 'function' && !global.minimizeWindow.__koduxStateV2) {
    global.__KODUX_SESSIONWINDOW_BASE_MINIMIZE__ = global.minimizeWindow;
    const wrapped = function(id) { const win=byId(id); if (!win) return; return minimize(win, 'api'); };
    wrapped.__koduxStateV2 = true; global.minimizeWindow = wrapped;
  }
  if (typeof global.maximizeWindow === 'function' && !global.maximizeWindow.__koduxStateV2) {
    const wrapped = function(id) { const win=byId(id); if (!win) return; if (win.classList.contains('minimized')) return restore(win, 'api'); const mode=modeOf(win); return mode === 'maximized' ? setDocked(win,'api') : setMaximized(win,'api'); };
    wrapped.__koduxStateV2 = true; global.maximizeWindow = wrapped;
  }

  document.addEventListener('click', function(e) {
    const resizeBtn = e.target.closest?.('[data-action="resize-mode"]');
    if (resizeBtn) {
      e.preventDefault(); e.stopImmediatePropagation();
      const win=resizeBtn.closest('.session-window'); if (!win) return;
      const id=win.id, prior=pendingClicks.get(id);
      if (prior) { clearTimeout(prior.timer); pendingClicks.delete(id); resizeAction(win,true); }
      else {
        const entry={ timer:setTimeout(()=>{ pendingClicks.delete(id); resizeAction(win,false); },280) };
        pendingClicks.set(id,entry);
      }
      return;
    }
    const actionBtn = e.target.closest?.('.session-window .win-controls button[data-action]');
    if (!actionBtn) return;
    const win=actionBtn.closest('.session-window'), action=actionBtn.dataset.action;
    if (action === 'minimize') { e.preventDefault(); e.stopImmediatePropagation(); minimize(win,'control'); }
    else if (action === 'maximize') { e.preventDefault(); e.stopImmediatePropagation(); if (win.classList.contains('minimized')) restore(win,'control'); else if (modeOf(win)==='maximized') setDocked(win,'control'); else setMaximized(win,'control'); }
  }, true);

  document.addEventListener('click', function(e) {
    const bubble=e.target.closest?.('#dock .dock-bubble'); if (!bubble) return;
    const id=bubble.id.replace(/^dock-/,''); const win=byId(id); if (!win) return;
    e.preventDefault(); e.stopImmediatePropagation(); restore(win,'dock');
  }, true);
  document.addEventListener('pointerdown', function(e) {
    const handle=e.target.closest?.('.session-window.minimized .resize-handle, .session-window.is-minimized .resize-handle');
    if (handle) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener('fullscreenchange', function() {
    document.querySelectorAll('.session-window:not(.tab-switcher-overlay)').forEach(win => {
      if (document.fullscreenElement === win) { win.dataset.mode='fullscreen'; win.dataset.restoreMode='maximized'; win.classList.add('maximized','mode-maximized','mode-fullscreen'); sync(win,'maximized','fullscreenchange'); }
      else if (win.dataset.mode === 'fullscreen' && !win.classList.contains('minimized')) { win.dataset.mode='maximized'; win.classList.remove('mode-fullscreen'); win.classList.add('maximized','mode-maximized'); sync(win,'fullscreen','fullscreenchange'); }
    });
  });

  const resizeButton = '<button type="button" data-action="resize-mode" title="Clique: maximizar/restaurar · duplo clique: fullscreen" aria-label="Alternar tamanho da janela">⛶</button>';
  function addResizeButton(win) {
    if (!win || win.classList.contains('tab-switcher-overlay') || win.querySelector('[data-action="resize-mode"]')) return;
    const controls=win.querySelector('.win-controls'); if (!controls) return;
    const max=controls.querySelector('[data-action="maximize"]');
    if (max) max.insertAdjacentHTML('afterend', resizeButton); else controls.insertAdjacentHTML('afterbegin',resizeButton);
  }
  document.querySelectorAll('.session-window').forEach(addResizeButton);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType !== 1) return;
    if (node.matches?.('.session-window')) addResizeButton(node);
    node.querySelectorAll?.('.session-window').forEach(addResizeButton);
  }))).observe(document.getElementById('stackWrap') || document.body,{childList:true,subtree:true});

  global.SessionWindowV2 = { getState(id){const win=byId(id); return win ? {id,mode:modeOf(win),minimized:win.classList.contains('minimized'),restoreMode:win.dataset.restoreMode||null} : null;}, minimizeWindow:id=>minimize(byId(id),'api'), restoreWindow:id=>restore(byId(id),'api'), resizeAction };
})(window, document);
