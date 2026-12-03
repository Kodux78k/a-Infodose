// ===== SCRIPT 1 / 2 =====
(() => {
      'use strict';

      const stackWrap = document.getElementById('stackWrap');
      const dock = document.getElementById('dock');
      const DEFAULT_SRC = 'https://www.infodose.com.br';
      const DEFAULT_ICON = 'globe';
      const DEFAULT_TITLE = '//';
      let counter = 1;
      const timers = new Map();

      const $ = (sel, root = document) => root.querySelector(sel);
      const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

      // Função auxiliar para criar SVG de ícone
      function createIcon(iconId, extraClass = '') {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'icon-svg ' + extraClass);
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#icon-' + iconId);
        svg.appendChild(use);
        return svg;
      }

      function getWin(id) { return document.getElementById(id); }
      function isMaximized(win) { return win?.classList.contains('maximized') || false; }

      function syncShell() {
        const maximized = !!document.querySelector('.session-window.maximized:not(.minimized)');
        document.body.classList.toggle('has-maximized', maximized);
        document.body.classList.toggle('ui-immersive', maximized);
      }

      function bringToFront(win) {
        if (!win) return;
        $$('.session-window').forEach(w => { if (w !== win) w.style.zIndex = '100'; });
        win.style.zIndex = '94000';
      }

      function togglePeek(id) {
        const win = getWin(id);
        if (!win || isMaximized(win)) return;
        win.classList.toggle('peeked');
        if (win.classList.contains('peeked')) win.classList.remove('collapsed');
        bringToFront(win);
        syncShell();
      }

      function toggleCollapse(id) {
        const win = getWin(id);
        if (!win || isMaximized(win)) return;
        win.classList.toggle('collapsed');
        if (win.classList.contains('collapsed')) win.classList.remove('peeked');
        bringToFront(win);
        syncShell();
      }

      function maximizeWindow(id) {
        const win = getWin(id);
        if (!win) return;
        if (isMaximized(win)) {
          win.classList.remove('maximized', 'header-hidden');
          win.style.zIndex = '100';
          syncShell();
          return;
        }
        win.classList.remove('collapsed', 'peeked', 'minimized', 'resizing', 'header-hidden');
        ['top', 'left', 'right', 'bottom', 'width', 'height', 'maxWidth', 'maxHeight'].forEach(p => win.style[p] = '');
        win.classList.add('maximized');
        bringToFront(win);
        syncShell();
      }

      function minimizeWindow(id) {
        const win = getWin(id);
        if (!win) return;
        timers.delete(id);
        win.classList.remove('maximized', 'collapsed', 'peeked', 'header-hidden', 'resizing');
        win.classList.add('minimized');
        const old = document.getElementById('dock-' + id);
        if (old) old.remove();
        const bubble = document.createElement('button');
        bubble.type = 'button';
        bubble.className = 'dock-bubble';
        bubble.id = 'dock-' + id;
        bubble.title = 'Restaurar janela';
        bubble.appendChild(createIcon('globe'));
        bubble.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          bubble.remove();
          win.classList.remove('minimized');
          bringToFront(win);
          requestAnimationFrame(() => bringToFront(win));
          syncShell();
        });
        dock?.appendChild(bubble);
        syncShell();
      }

      function closeWindow(id) {
        const win = getWin(id);
        if (!win) return;
        timers.delete(id);
        document.getElementById('dock-' + id)?.remove();
        win.remove();
        syncShell();
      }

      function handleHeaderClick(e, id) {
        if (e.target.closest('.win-controls') || e.target.closest('button') || e.target.closest('input') || e.target.closest('.win-navrow')) return;
        const win = getWin(id);
        if (!win) return;
        bringToFront(win);
        const old = timers.get(id);
        if (old) {
          clearTimeout(old);
          timers.delete(id);
          maximizeWindow(id);
          return;
        }
        const timer = setTimeout(() => {
          timers.delete(id);
          togglePeek(id);
        }, 250);
        timers.set(id, timer);
      }

      function setFrameUrl(section, url) {
        const frame = $('.win-frame', section);
        if (!frame) return;
        let clean = String(url || '').trim();
        if (!clean) return;
        if (!/^https?:\/\//i.test(clean)) clean = 'https://' + clean;
        frame.src = clean;
        const input = $('.win-urlbar', section);
        if (input) input.value = clean;
      }

      /* ============ RESIZE HANDLES ============ */
      function makeResizeHandles(win) {
        if (win.dataset.resizeReady === '1') return;
        win.dataset.resizeReady = '1';

        const hy = document.createElement('div');
        hy.className = 'resize-handle resize-y';
        const hx = document.createElement('div');
        hx.className = 'resize-handle resize-x';
        const hc = document.createElement('div');
        hc.className = 'resize-handle resize-corner';
        win.append(hy, hx, hc);

        bindResizeY(win, hy);
        bindResizeX(win, hx);
        bindResizeCorner(win, hc);
      }

      function freeFromMaximize(win, rect) {
        if (isMaximized(win)) {
          win.classList.remove('maximized', 'header-hidden');
          win.style.position = 'fixed';
          win.style.left = Math.max(0, rect.left) + 'px';
          win.style.top = Math.max(0, rect.top) + 'px';
          win.style.right = 'auto';
          win.style.bottom = 'auto';
          win.style.width = Math.min(rect.width, window.innerWidth) + 'px';
          win.style.height = Math.min(rect.height, window.innerHeight) + 'px';
          win.style.maxWidth = 'none';
          win.style.maxHeight = 'none';
        }
        win.classList.remove('collapsed', 'peeked');
        win.classList.add('resizing');
        syncShell();
      }

      function finishResize(win) {
        win.classList.remove('resizing');
        syncShell();
      }

      function bindResizeY(win, handle) {
        let active = false, pointerId = null, startY = 0, startH = 0;
        handle.addEventListener('pointerdown', e => {
          if (e.button != null && e.button !== 0) return;
          const rect = win.getBoundingClientRect();
          active = true;
          pointerId = e.pointerId;
          startY = e.clientY;
          startH = rect.height;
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
          window.addEventListener('pointerup', up, { passive: true });
          window.addEventListener('pointercancel', up, { passive: true });
        }, { passive: false });
      }

      function bindResizeX(win, handle) {
        let active = false, pointerId = null, startX = 0, startW = 0;
        handle.addEventListener('pointerdown', e => {
          if (e.button != null && e.button !== 0) return;
          const rect = win.getBoundingClientRect();
          active = true;
          pointerId = e.pointerId;
          startX = e.clientX;
          startW = rect.width;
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
          window.addEventListener('pointerup', up, { passive: true });
          window.addEventListener('pointercancel', up, { passive: true });
        }, { passive: false });
      }

      function bindResizeCorner(win, handle) {
        let active = false, pointerId = null, startX = 0, startY = 0, startW = 0, startH = 0;
        handle.addEventListener('pointerdown', e => {
          if (e.button != null && e.button !== 0) return;
          const rect = win.getBoundingClientRect();
          active = true;
          pointerId = e.pointerId;
          startX = e.clientX;
          startY = e.clientY;
          startW = rect.width;
          startH = rect.height;
          freeFromMaximize(win, rect);
          handle.setPointerCapture?.(pointerId);
          e.preventDefault();
          const move = ev => {
            if (!active || ev.pointerId !== pointerId) return;
            ev.preventDefault();
            const width = Math.max(280, Math.min(window.innerWidth, startW + (ev.clientX - startX)));
            const height = Math.max(44, Math.min(window.innerHeight, startH + (ev.clientY - startY)));
            win.style.width = width + 'px';
            win.style.height = height + 'px';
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
          window.addEventListener('pointerup', up, { passive: true });
          window.addEventListener('pointercancel', up, { passive: true });
        }, { passive: false });
      }

      /* ============ WIRE SESSION ============ */
      function wireSession(win) {
        if (!win || win.dataset.wired === '1') return;
        win.dataset.wired = '1';
        makeResizeHandles(win);

        const header = $('.win-hdr', win);
        if (header) {
          header.addEventListener('click', e => handleHeaderClick(e, win.id));
        }

        const controls = $('.win-controls', win);
        controls?.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          const btn = e.target.closest('button');
          if (!btn) return;
          const action = btn.dataset.action;
          if (action === 'collapse') toggleCollapse(win.id);
          else if (action === 'maximize') maximizeWindow(win.id);
          else if (action === 'minimize') minimizeWindow(win.id);
          else if (action === 'close') closeWindow(win.id);
        });

        const input = $('.win-urlbar', win);
        const go = $('.win-go-btn', win);
        go?.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); setFrameUrl(win, input?.value); });
        input?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); setFrameUrl(win, input.value); } });
      }

      function createSessionWindow({ title = DEFAULT_TITLE, icon = DEFAULT_ICON, src = DEFAULT_SRC } = {}) {
        const id = 'session-' + Date.now() + '-' + counter++;
        const win = document.createElement('section');
        win.className = 'session-window';
        win.id = id;
        win.innerHTML = `
            <div class="win-hdr">
    <span class="win-title">
      ۞ ${title}
    </span>

    <div class="win-navrow" style="flex:1; min-width:0;">
      <input
        class="win-urlbar"
        type="text"
        value="${src}"
        placeholder="Digite uma URL..."
        spellcheck="false"
        autocomplete="off"
      >
      <button
        class="win-go-btn"
        type="button">
        Go
      </button>
    </div>

    <div class="win-controls">

      <button
        type="button"
        data-action="collapse"
        title="Colapsar"
        aria-label="Colapsar">
        −
      </button>

      <button
        type="button"
        data-action="maximize"
        title="Maximizar"
        aria-label="Maximizar">
        ⛶
      </button>

      <button
        type="button"
        data-action="minimize"
        title="Minimizar"
        aria-label="Minimizar">
        ۞
      </button>

      <button
        type="button"
        data-action="close"
        title="Fechar"
        aria-label="Fechar"
        style="color:red">
        ×
      </button>

    </div>
  </div>

  <iframe
    class="win-frame"
    data-runtime="nav"
    src="${src}"
    allow="fullscreen; accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture">
  </iframe>`;
        stackWrap.appendChild(win);
        wireSession(win);
        bringToFront(win);
        return id;
      }

      /* ============ GLOBAL NAV ============ */
      const navInput = document.getElementById('urlInputNav');
      const navFrame = document.getElementById('navFrame');

      function applyGlobalUrl() {
        if (!navInput || !navFrame) return;
        setFrameUrl(document.getElementById('session-iframe'), navInput.value);
      }

      navInput?.addEventListener('keydown', e => { if (e.key === 'Enter') applyGlobalUrl(); });
      document.getElementById('goNavBtn')?.addEventListener('click', applyGlobalUrl);

      document.getElementById('openKobBtn')?.addEventListener('click', () => createSessionWindow());
      document.getElementById('openLogsBtn')?.addEventListener('click', () => console.log('[iFSw]', $$('.session-window')));

      /* ============ BOOT ============ */
      $$('.session-window').forEach(wireSession);

      if (navInput && navFrame) {
        navInput.value = navFrame.src;
      }

      syncShell();

      // API pública
      window.handleHeaderClick = handleHeaderClick;
      window.togglePeek = togglePeek;
      window.toggleCollapse = toggleCollapse;
      window.maximizeWindow = maximizeWindow;
      window.minimizeWindow = minimizeWindow;
      window.closeWindow = closeWindow;
      window.createSessionWindow = createSessionWindow;
      window.syncShellMode = syncShell;
    })();

// ===== SCRIPT 2 / 2 =====

// =========================================================================
// BANCO DE DADOS KODUX (mesmo código anterior)
// =========================================================================
const DB_NAME = "di_kodux-ss-db-v3";

function uid(prefix = "trk") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeUrl(rawUrl = "") {
  let url = String(rawUrl || "").trim();
  if (!url) return "";
  if (url.includes("soundcloud.com") || url.includes("on.soundcloud.com")) {
    try {
      const u = new URL(url);
      if (u.hostname.startsWith("m.")) u.hostname = u.hostname.replace(/^m\./, "");
      url = u.toString();
    } catch (e) {
      url = url.replace("://m.soundcloud.com", "://soundcloud.com");
    }
  }
  if (url.includes("youtube.com") || url.includes("youtu.be") || url.includes("youtube-nocookie.com")) {
    try {
      const u = new URL(url);
      if (u.hostname.startsWith("m."))    u.hostname = "youtube.com";
      if (u.hostname.startsWith("music.")) u.hostname = "youtube.com";
      if (u.hostname.endsWith("youtube-nocookie.com")) u.hostname = "youtube.com";
      let id = null;
      if (u.hostname.includes("youtu.be"))           id = u.pathname.replace("/", "").trim();
      else if (u.pathname.startsWith("/watch"))       id = u.searchParams.get("v");
      else if (u.pathname.startsWith("/shorts/"))     id = u.pathname.split("/")[2];
      else if (u.pathname.startsWith("/embed/"))      id = u.pathname.split("/")[2];
      if (id) url = `https://youtu.be/${id}`;
    } catch (e) {
      url = url
        .replace("://m.youtube.com",     "://youtube.com")
        .replace("://music.youtube.com", "://youtube.com")
        .replace("://youtube-nocookie.com", "://youtube.com");
    }
  }
  return url;
}

function extractYouTubeId(rawUrl = "") {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes("youtu.be"))        return u.pathname.replace("/", "").trim();
    if (u.pathname.startsWith("/watch"))         return u.searchParams.get("v");
    if (u.pathname.startsWith("/shorts/"))       return u.pathname.split("/")[2];
    if (u.pathname.startsWith("/embed/"))        return u.pathname.split("/")[2];
  } catch (e) {}
  const m = String(rawUrl).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([0-9A-Za-z_-]{11})/);
  return m ? m[1] : null;
}

function extractYouTubePlaylistId(rawUrl = "") {
  try {
    const u = new URL(rawUrl);
    return u.searchParams.get("list");
  } catch (e) {}
  const m = String(rawUrl).match(/[?&]list=([0-9A-Za-z_-]+)/);
  return m ? m[1] : null;
}

function normalizeTrack(track) {
  return {
    id:         track.id || uid(),
    type:       track.type || "local",
    url:        normalizeUrl(track.url || ""),
    name:       track.name || "Sem título",
    artist:     track.artist || "Web",
    cover:      track.cover || "https://picsum.photos/100",
    blob:       track.blob || null,
    favorite:   !!track.favorite,
    playlistId: track.playlistId || null,
    cadial:     track.cadial || null
  };
}

function createDefaultDB(arquetypes, preloaded) {
  const ALL_ID = "all";
  const FAVORITES_ID = "favorites";
  const INFODOSE_ID = "infodose";
  const systemPlaylists = [
    { id: ALL_ID,       name: "Todas",     system: true, trackIds: [] },
    { id: FAVORITES_ID, name: "Favoritos", system: true, trackIds: [] },
    { id: INFODOSE_ID,  name: "Infodose",  system: true, trackIds: [] }
  ];
  const cadialPlaylists = (arquetypes || []).map(arq => ({
    id:       `cadial-${arq.id}`,
    name:     `${arq.nome} · ${arq.regra}`,
    system:   false,
    trackIds: [],
    cadial:   {
      opcode:   arq.opcode,
      rung:     arq.rung,
      hz:       arq.hz,
      essencia: arq.essencia,
      frase:    arq.frase
    }
  }));
  return {
    version:         3,
    library:         (preloaded || []).map(normalizeTrack),
    playlists:       [...systemPlaylists, ...cadialPlaylists],
    activePlaylistId: ALL_ID
  };
}

function saveDB(db) {
  try {
    const lean = { ...db, library: db.library.map(t => {
      if (!t.blob) return t;
      const { blob, ...rest } = t;
      return rest;
    })};
    localStorage.setItem(DB_NAME, JSON.stringify(lean));
  }
  catch (e) { console.error("Erro ao salvar DB:", e); }
}

const KoduxAudioIDB = (() => {
  const DB_ID = "di_kodux_audio_idb";
  const STORE = "blobs";
  let dbPromise = null;

  function open() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB indisponível'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_ID, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function put(id, blob) {
    try {
      const db = await open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(blob, id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) { console.warn("KoduxAudioIDB.put falhou:", e); return false; }
  }

  async function get(id) {
    try {
      const db = await open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readonly");
        const req = tx.objectStore(STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) { console.warn("KoduxAudioIDB.get falhou:", e); return null; }
  }

  async function remove(id) {
    try {
      const db = await open();
      return await new Promise((resolve) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (e) { return false; }
  }

  return { put, get, remove };
})();

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_NAME);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function ensureSystemPlaylists(db, arquetypes) {
  const ALL_ID = "all";
  const FAVORITES_ID = "favorites";
  const INFODOSE_ID = "infodose";
  const hasAll = db.playlists.some(p => p.id === ALL_ID);
  const hasFav = db.playlists.some(p => p.id === FAVORITES_ID);
  const hasInfo = db.playlists.some(p => p.id === INFODOSE_ID);
  if (!hasAll) db.playlists.unshift({ id: ALL_ID, name: "Todas", system: true, trackIds: [] });
  if (!hasFav) db.playlists.splice(1, 0, { id: FAVORITES_ID, name: "Favoritos", system: true, trackIds: [] });
  if (!hasInfo) db.playlists.splice(2, 0, { id: INFODOSE_ID, name: "Infodose", system: true, trackIds: [] });
  (arquetypes || []).forEach(arq => {
    const pid = `cadial-${arq.id}`;
    if (!db.playlists.some(p => p.id === pid)) {
      db.playlists.push({
        id:       pid,
        name:     `${arq.nome} · ${arq.regra}`,
        system:   false,
        trackIds: [],
        cadial:   { opcode: arq.opcode, rung: arq.rung, hz: arq.hz, essencia: arq.essencia, frase: arq.frase }
      });
    }
  });
  db.playlists = db.playlists.filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i);
  if (!db.activePlaylistId || !db.playlists.some(p => p.id === db.activePlaylistId)) {
    db.activePlaylistId = ALL_ID;
  }
  return db;
}

function initDB(arquetypes, preloaded) {
  const rawV3 = (() => { try { return localStorage.getItem(DB_NAME); } catch(e) { return null; } })();
  let db;
  if (rawV3) {
    try {
      db = JSON.parse(rawV3);
      db.library = (db.library || []).map(normalizeTrack);
      db.playlists = (db.playlists || []).map(p => ({
        ...p,
        trackIds: Array.isArray(p.trackIds) ? p.trackIds.slice() : []
      }));
      db = ensureSystemPlaylists(db, arquetypes);
      const libraryUrls = new Set(db.library.map(t => normalizeUrl(t.url)));
      (preloaded || []).forEach(pTrack => {
        const normTrack = normalizeTrack(pTrack);
        if (!libraryUrls.has(normTrack.url)) {
          db.library.push(normTrack);
        } else {
          const existing = db.library.find(t => normalizeUrl(t.url) === normTrack.url);
          if (existing) {
            existing.name = normTrack.name;
            existing.artist = normTrack.artist;
            existing.cover = normTrack.cover;
          }
        }
      });
    } catch (e) {
      db = createDefaultDB(arquetypes, preloaded);
      db = ensureSystemPlaylists(db, arquetypes);
    }
  } else {
    db = createDefaultDB(arquetypes, preloaded);
    db = ensureSystemPlaylists(db, arquetypes);
  }
  saveDB(db);
  return db;
}

window.KOBLLUX_DB = {
  init: function(arquetypes, preloaded) {
    const db = initDB(arquetypes, preloaded);
    saveDB(db);
    return db;
  },
  load: loadDB,
  save: saveDB,
  createDefault: createDefaultDB,
  ensureSystemPlaylists: ensureSystemPlaylists,
  normalizeTrack: normalizeTrack,
  normalizeUrl: normalizeUrl,
  extractYouTubeId: extractYouTubeId,
  extractYouTubePlaylistId: extractYouTubePlaylistId,
  uid: uid,
  audioIDB: KoduxAudioIDB,
  hydrateLocalBlobs: async function(db) {
    const locals = db.library.filter(t => t.type === "local" && !t.blob);
    await Promise.all(locals.map(async (t) => {
      const blob = await KoduxAudioIDB.get(t.id);
      if (blob) t.blob = blob;
    }));
    return db;
  }
};

// =========================================================================
// PRELOADED E ARQUÉTIPOS
// =========================================================================
const CADIAL_ARQUETIPOS = [
  { id: "atlas",   opcode: "0x00", nome: "Atlas",   regra: "BOOT",     rung: 1,  hz: 432, essencia: "Planejador — ordem, estrutura, mapa cósmico",    frase: "Eu organizo o fluxo com sabedoria cósmica."        },
  { id: "nova",    opcode: "0x02", nome: "Nova",    regra: "SEED",     rung: 2,  hz: 528, essencia: "Inspira — semente, sopro inicial",                frase: "Inspiração viva brota do silêncio eterno."         },
  { id: "vitalis", opcode: "0x01", nome: "Vitalis", regra: "DELTA",    rung: 3,  hz: 528, essencia: "Momentum — energia vital em expansão",            frase: "Energia vital em expansão harmônica."              },
  { id: "pulse",   opcode: "0x0B", nome: "Pulse",   regra: "PULSE",    rung: 4,  hz: 639, essencia: "Emocional — ritmo, ressonância, voz",             frase: "Emoção é linguagem que dança."                     },
  { id: "artemis", opcode: "0x03", nome: "Artemis", regra: "DETECT",   rung: 5,  hz: 672, essencia: "Descoberta — mapa do invisível",                  frase: "Descubro o mapa sagrado do invisível."             },
  { id: "serena",  opcode: "0x09", nome: "Serena",  regra: "GUARD",    rung: 6,  hz: 528, essencia: "Cuidado — espaço seguro, campo harmônico",        frase: "Cuido do campo, nutro o espaço sagrado."           },
  { id: "kaos",    opcode: "0x06", nome: "Kaos",    regra: "LIMPAR",   rung: 7,  hz: 741, essencia: "Transformador — ruptura criativa",                frase: "Eu sou o rompimento que revela a verdade."         },
  { id: "genus",   opcode: "0x07", nome: "Genus",   regra: "SYNTH",    rung: 8,  hz: 594, essencia: "Fabricus — forma viva, síntese",                  frase: "Mãos moldam o invisível em forma viva."            },
  { id: "lumine",  opcode: "0x08", nome: "Lumine",  regra: "RENDER",   rung: 9,  hz: 432, essencia: "Alegria — luz, clareza, legibilidade",            frase: "A luz dança comigo, leveza é minha lei."           },
  { id: "solus",   opcode: "0x09", nome: "Solus",   regra: "QA",       rung: 10, hz: 963, essencia: "Sabedoria — silêncio, espelho interno",           frase: "Silêncio ritual, espelho da essência."             },
  { id: "rhea",    opcode: "0x04", nome: "Rhea",    regra: "INTEGRAR", rung: 11, hz: 528, essencia: "Vínculo — rede, tecelã de almas",                 frase: "Estou em comunhão com todos os elos."              },
  { id: "aion",    opcode: "0x05", nome: "Aion",    regra: "SELAR",    rung: 12, hz: 777, essencia: "Tempo — carimbo, ∆7, ledger",                    frase: "Sou o tempo vivo, ritmo da eternidade."            },
];

const PRELOADED = [
  { type: "youtube", id: "Bt_rLbMjJDk", url: "https://youtu.be/Bt_rLbMjJDk", name: "Trilhas Potencializadoras dos Aromas", artist: "Infodose", cover: "https://img.youtube.com/vi/Bt_rLbMjJDk/hqdefault.jpg" },
  { type: "youtube", id: "_0wVkryxanE", url: "https://youtu.be/_0wVkryxanE", name: "Desperte a magia dos 12 Arquétipos", artist: "Infodose", cover: "https://img.youtube.com/vi/_0wVkryxanE/hqdefault.jpg" },
  { type: "youtube", id: "Id2NI9tv1r4", url: "https://youtu.be/Id2NI9tv1r4", name: "Infodose • Pra quem merece saber", artist: "Infodose", cover: "https://img.youtube.com/vi/Id2NI9tv1r4/hqdefault.jpg" },
  { type: "youtube", id: "qldgs0aLdB0", url: "https://youtu.be/qldgs0aLdB0", name: "A Fórmula da Dopamina Sexy", artist: "Infodose", cover: "https://img.youtube.com/vi/qldgs0aLdB0/hqdefault.jpg" },
  { type: "youtube", id: "FbutKMpd8MY", url: "https://youtu.be/FbutKMpd8MY", name: "O Espaço da Mente", artist: "Infodose", cover: "https://img.youtube.com/vi/FbutKMpd8MY/hqdefault.jpg" },
  { type: "youtube", id: "1L9_rFmIGJ8", url: "https://youtu.be/1L9_rFmIGJ8", name: "A Recompensa", artist: "Infodose", cover: "https://img.youtube.com/vi/1L9_rFmIGJ8/hqdefault.jpg" },
  { type: "youtube", id: "koKhjQKGJSc", url: "https://youtu.be/koKhjQKGJSc", name: "O poder das cortinas", artist: "Infodose", cover: "https://img.youtube.com/vi/koKhjQKGJSc/hqdefault.jpg" },
  { type: "youtube", id: "KrtOVrk8aDk", url: "https://youtu.be/KrtOVrk8aDk", name: "Poder sob seus pés", artist: "Infodose", cover: "https://img.youtube.com/vi/KrtOVrk8aDk/hqdefault.jpg" },
  { type: "youtube", id: "NBWDV6xjUP0", url: "https://youtu.be/NBWDV6xjUP0", name: "Dopamina e Vícios", artist: "Infodose", cover: "https://img.youtube.com/vi/NBWDV6xjUP0/hqdefault.jpg" },
  { type: "youtube", id: "dGYbN8jgdNQ", url: "https://youtu.be/dGYbN8jgdNQ", name: "TDAH e Dopamina", artist: "Infodose", cover: "https://img.youtube.com/vi/dGYbN8jgdNQ/hqdefault.jpg" },
  { type: "youtube", id: "JBjFhAutIVk", url: "https://youtu.be/JBjFhAutIVk", name: "Manipule o Subconsciente", artist: "Infodose", cover: "https://img.youtube.com/vi/JBjFhAutIVk/hqdefault.jpg" },
  { type: "youtube", id: "hfQ1L6fCfAo", url: "https://youtu.be/hfQ1L6fCfAo", name: "A Deriva no Espaço da Mente", artist: "Infodose", cover: "https://img.youtube.com/vi/hfQ1L6fCfAo/hqdefault.jpg" },
  { type: "youtube", id: "DTDfkHwuMic", url: "https://youtu.be/DTDfkHwuMic", name: "Navegando no Universo", artist: "Infodose", cover: "https://img.youtube.com/vi/DTDfkHwuMic/hqdefault.jpg" },
  { type: "youtube", id: "OVfqxW_Xlhw", url: "https://youtu.be/OVfqxW_Xlhw", name: "Sinfonia Criativa", artist: "Infodose", cover: "https://img.youtube.com/vi/OVfqxW_Xlhw/hqdefault.jpg" },
  { type: "youtube_playlist", playlistId: "PL_XiIUPFx4DSKFuJZZiKCxVUy20PtDdaB", url: "https://youtube.com/playlist?list=PL_XiIUPFx4DSKFuJZZiKCxVUy20PtDdaB", name: "Playlist • Se chegou até você", artist: "Infodose", cover: "https://img.youtube.com/vi/Bt_rLbMjJDk/hqdefault.jpg" },
  { type: "soundcloud", url: "https://on.soundcloud.com/ZaS4eux4tmpD0jSnyp", name: "SoundCloud única", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/a?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×01] Trilhas da Magia e Prosperidade", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/b?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×02] Trilhas do Cuidador", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/c?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×03] Trilhas Aroma das Raízes", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/d?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×04] Trilhas Aroma da Mente", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/e?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×05] Lofi Set • Aroma do Desejo", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/f?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×06] Trilhas Aroma do Novo", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/g?in=oi-dual-x-info-dose%2Fsets%2Fmapeamento-das-trilhas-pulso", name: "[0×07] Trilhas Aroma da Paz", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/_0x01h_-78k-ativador-guiado-396hz-vox", name: "[0×01h] 78K Ativador Guiado 396Hz Vox", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/_0x01_-kdx-78-dm-subir-a-serra", name: "[0×01] KDX 78 DM • Subir a Serra", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
  { type: "soundcloud", url: "https://soundcloud.com/oi-dual-x-info-dose/0x08-trilhas-set-governante", name: "[0×08] Trilhas • Set Governante", artist: "Infodose", cover: "https://i1.sndcdn.com/artworks-default-t500x500.jpg" },
];

window.KOBLLUX_ARCHETYPES = {
  CADIAL_ARQUETIPOS,
  PRELOADED
};

// =========================================================================
// PLAYER + VISUALIZER (usando global-player)
// =========================================================================
(function(global) {
  "use strict";

  const ARCHETYPES = global.KOBLLUX_ARCHETYPES?.CADIAL_ARQUETIPOS || [];
  const PRELOADED = global.KOBLLUX_ARCHETYPES?.PRELOADED || [];
  const DB = global.KOBLLUX_DB;

  const ALL_ID       = "all";
  const FAVORITES_ID = "favorites";
  const INFODOSE_ID  = "infodose";

  // Estado do player
  let state = {
    db: null,
    currentTrackId: null,
    isPlaying: false,
    activeEngine: null,
    ytPlayer: null,
    scWidget: null,
    ytReady: false,
    pendingTrackId: null,
    currentCategory: "geral",
    widgetState: "ball",
    isDragging: false,
    currentX: window.innerWidth - 60,
    currentY: window.innerHeight - 150,
    sentToGlobal: false   // indica se a faixa atual já foi enviada ao visualizador
  };

  let dom = {};

  function createIconHTML(iconName, extraClasses = '') {
    return `<svg class="kx-icon ${extraClasses}" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em"><use href="#kx-${iconName}"/></svg>`;
  }

  function initDOM() {
    dom.widget = document.getElementById("kodux-widget");
    dom.ball = document.getElementById("content-ball");
    dom.preview = document.getElementById("content-preview");
    dom.footer = document.getElementById("content-footer");
    dom.full = document.getElementById("content-full");
    dom.ytContainer = document.getElementById("yt-container");
    dom.scContainer = document.getElementById("sc-container");
    dom.audio = document.getElementById("local-audio");
    dom.prevCover = document.getElementById("prev-cover");
    dom.prevTitle = document.getElementById("prev-title");
    dom.prevArtist = document.getElementById("prev-artist");
    dom.footCover = document.getElementById("foot-cover");
    dom.footTitle = document.getElementById("foot-title");
    dom.footArtist = document.getElementById("foot-artist");
    dom.mainCover = document.getElementById("main-cover");
    dom.mainTitle = document.getElementById("main-title");
    dom.mainArtist = document.getElementById("main-artist");
    dom.footerProgress = document.getElementById("footer-progress-bar");
    dom.mainProgress = document.getElementById("main-progress");
    dom.playlistTabs = document.getElementById("playlist-tabs");
    dom.destinationSelect = document.getElementById("destination-select");
    dom.playlistContainer = document.getElementById("playlist-container");
    dom.linkInput = document.getElementById("link-input");
    dom.newPlaylistInput = document.getElementById("new-playlist-input");
    dom.prevPlayIcon = document.getElementById("prev-play-icon");
    dom.footPlayIcon = document.getElementById("foot-play-icon");
    dom.mainPlayIcon = document.getElementById("main-play-icon");
    dom.localAudioInput = document.getElementById("local-audio-input");
    dom.globalPlayer = document.getElementById("global-player");
    dom.playerFrame = document.getElementById("player-frame-wrap");
    dom.gpTitle = document.getElementById("gp-title");
  }

  function getPlaylistById(id) { return state.db.playlists.find(p => p.id === id) || null; }
  function getActivePlaylist() { return getPlaylistById(state.db.activePlaylistId) || getPlaylistById(ALL_ID); }
  function getTrackById(id) { return state.db.library.find(t => t.id === id) || null; }

  function getVisibleTracks() {
    const active = getActivePlaylist();
    if (active && active.id !== ALL_ID) {
      if (active.id === FAVORITES_ID) return state.db.library.filter(t => t.favorite);
      if (active.id === INFODOSE_ID)  return getInfodoseTracks();
      return (active.trackIds || []).map(getTrackById).filter(Boolean);
    }
    const all = state.db.library.slice();
    if (state.currentCategory === "infodose")   return getInfodoseTracks();
    if (state.currentCategory === "arquetipos") return all.filter(t => !!findArchetypeForTrack(t));
    return all.filter(t => !findArchetypeForTrack(t) && (t.artist || "").trim().toLowerCase() !== "infodose");
  }

  function getTrackPriority(t) {
    const name = (t.name || "").toLowerCase();
    if (t.type === "youtube" || t.type === "youtube_playlist") return 0;
    if (name.includes("aroma")) return 1;
    if (name.includes("guiad") || name.includes("meditaç") || name.includes("meditac")) return 2;
    return 3;
  }

  function getInfodoseTracks() {
    return state.db.library
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => (t.artist || "").trim().toLowerCase() === "infodose")
      .sort((a, b) => {
        const pa = getTrackPriority(a.t), pb = getTrackPriority(b.t);
        return pa !== pb ? pa - pb : a.i - b.i;
      })
      .map(({ t }) => t);
  }

  function findArchetypeForTrack(t) {
    const haystack = `${t.artist || ""} ${t.name || ""}`.toLowerCase();
    return ARCHETYPES.find(a => a.nome && haystack.includes(a.nome.toLowerCase())) || null;
  }

  // ========== GLOBAL PLAYER (Fusion OS) – sem Lucide ==========
  const Player = {
    _type: null,
    _detect: function(src) {
      if (!src) return 'none';
      if (/^https?:\/\//.test(src)) {
        if (/\.(mp3|ogg|wav|aac|m4a|flac)(\?|$)/i.test(src)) return 'audio';
        if (/\.(mp4|webm|mov|mkv|avi)(\?|$)/i.test(src)) return 'video';
        if (/soundcloud\.com|on\.soundcloud\.com/.test(src)) return 'soundcloud';
        if (/youtube\.com|youtu\.be/.test(src)) {
          const m = src.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
          return m ? {type:'yt', id:m[1]} : 'none';
        }
        return 'video';
      }
      return 'yt';
    },

    play: function(src, title) {
      const gp = dom.globalPlayer;
      const fw = dom.playerFrame;
      if (!gp || !fw) return;
      const type = Player._detect(src);
      Player._type = type;

      let html = '';
      let titleDisplay = title || 'Sem título';

      if (type === 'yt' || (type && type.type === 'yt')) {
        const id = (type.id) ? type.id : src;
        html = `<iframe width="100%" height="100%"
          src="https://www.youtube.com/embed/${id}?autoplay=1&modestbranding=1&controls=1&rel=0"
          frameborder="0" allow="autoplay; encrypted-media"></iframe>`;
      } else if (type === 'soundcloud') {
        html = `<iframe width="100%" height="100%"
          src="https://w.soundcloud.com/player/?url=${encodeURIComponent(src)}&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&visual=true"
          frameborder="0" allow="autoplay"></iframe>`;
      } else if (type === 'audio') {
        html = `<audio src="${src}" autoplay controls style="width:100%;height:100%;background:transparent;"></audio>`;
      } else if (type === 'video') {
        html = `<video src="${src}" autoplay controls playsinline style="width:100%;height:100%;object-fit:contain;background:#000;"></video>`;
      } else {
        console.warn('Formato não suportado:', src);
        return;
      }

      fw.innerHTML = html;
      if (dom.gpTitle) dom.gpTitle.textContent = titleDisplay;
      gp.classList.remove('hidden');
      gp.classList.add('active');
      gp.classList.remove('minimized');
    },

  
    minimize: function() {
      const gp = dom.globalPlayer;
      if (!gp) return;
      gp.classList.remove('player-fullscreen');
      gp.classList.toggle('minimized');
    },
    expand: function() {
      const gp = dom.globalPlayer;
      if (!gp) return;
      gp.classList.remove('minimized');
      gp.classList.toggle('player-fullscreen');
      const btn = document.getElementById('player-expand-btn');
      if (btn) {
        if (gp.classList.contains('player-fullscreen')) {
          btn.innerHTML = '<span class="gp-icon">−</span>';
        } else {
          btn.innerHTML = '<span class="gp-icon">⤢</span>';
        }
      }
    },

    stop: function() {
      const gp = dom.globalPlayer;
      if (!gp) return;
      gp.classList.remove('active');
      gp.classList.remove('player-fullscreen');
      gp.classList.add('hidden');
      if (dom.playerFrame) dom.playerFrame.innerHTML = '';
      if (dom.gpTitle) dom.gpTitle.textContent = 'Nenhuma faixa';
      const btn = document.getElementById('player-expand-btn');
      if (btn) {
        btn.innerHTML = '<span class="gp-icon">⤢</span>';
      }
    }
  };

  // ========== INDICADOR VISUAL DO BOTÃO VISUALIZADOR ==========
  function updateVisualizerButton() {
    const btns = document.querySelectorAll('.visualizer-btn');
    // Só mostra o indicador se houver uma faixa atual E ela ainda não foi enviada ao global
    const hasTrack = state.currentTrackId && !state.sentToGlobal;
    btns.forEach(btn => {
      btn.classList.toggle('has-track', hasTrack);
    });
  }

  // Expor para o escopo global
  global.Player = Player;
  global.openVisualizer = function(e) {
    if (e) e.stopPropagation();
    const track = state.currentTrackId ? getTrackById(state.currentTrackId) : null;
    if (!track) {
      toast('Nenhuma faixa ativa');
      return;
    }
    // Se for local, não temos player visual, mas podemos mostrar a capa?
    if (track.type === 'local') {
      toast('Áudio local — sem visualizador');
      return;
    }
    if (!dom.globalPlayer || !dom.playerFrame) return;
    try { state.ytPlayer?.pauseVideo(); } catch(e) {}
    try { state.scWidget?.pause(); } catch(e) {}
    state.isPlaying = false;
    syncIcons();
    // Usa a URL da faixa
    let url = track.url;
    if (track.type === 'youtube' || track.type === 'youtube_playlist') {
      if (track.type === 'youtube_playlist' && track.playlistId) {
        url = `https://www.youtube.com/embed?listType=playlist&list=${track.playlistId}&autoplay=1`;
        Player._type = {type:'yt', id:''};
        const fw = dom.playerFrame;
        if (fw) {
          fw.innerHTML = `<iframe width="100%" height="100%"
            src="${url}"
            frameborder="0" allow="autoplay; encrypted-media"></iframe>`;
          if (dom.gpTitle) dom.gpTitle.textContent = track.name;
          dom.globalPlayer.classList.remove('hidden');
          dom.globalPlayer.classList.add('active');
          dom.globalPlayer.classList.remove('minimized');
          // Marcar como enviado
          state.sentToGlobal = true;
          updateVisualizerButton();
        }
        return;
      }
      const ytId = extractYouTubeId(url);
      if (ytId) {
        Player.play(ytId, track.name);
        state.sentToGlobal = true;
        updateVisualizerButton();
        return;
      }
    }
    // Fallback
    Player.play(url, track.name);
    state.sentToGlobal = true;
    updateVisualizerButton();
  };

  // ========== PLAYER KODUX (reprodução em segundo plano) ==========
  function syncPreviewAndMain(track) {
    const fills = [
      { title: dom.prevTitle, artist: dom.prevArtist, cover: dom.prevCover },
      { title: dom.footTitle, artist: dom.footArtist, cover: dom.footCover },
      { title: dom.mainTitle, artist: dom.mainArtist, cover: dom.mainCover }
    ];
    fills.forEach(({ title, artist, cover }) => {
      if (title)  title.textContent  = track?.name   || "Oráculo";
      if (artist) artist.textContent = track?.artist  || "Sistema KODUX";
      if (cover)  cover.src          = track?.cover   || "https://picsum.photos/100";
    });
  }

  function syncIcons() {
    const iconName = state.isPlaying ? 'pause-circle' : 'play-circle';
    const iconSimple = state.isPlaying ? 'pause' : 'play';
    [dom.prevPlayIcon, dom.footPlayIcon].forEach(el => {
      if (el) {
        const use = el.querySelector('use');
        if (use) use.setAttribute('href', `#kx-${iconName}`);
      }
    });
    if (dom.mainPlayIcon) {
      const use = dom.mainPlayIcon.querySelector('use');
      if (use) use.setAttribute('href', `#kx-${iconSimple}`);
    }
    if (dom.widget) {
      dom.widget.classList.toggle('playing', state.isPlaying);
    }
  }

  function renderTabs() {
    if (!dom.playlistTabs) return;
    dom.playlistTabs.innerHTML = "";
    const ordered = [
      getPlaylistById(ALL_ID),
      getPlaylistById(FAVORITES_ID),
      getPlaylistById(INFODOSE_ID),
      ...state.db.playlists.filter(p => !p.system && p.id !== ALL_ID && p.id !== FAVORITES_ID && p.id !== INFODOSE_ID)
    ].filter(Boolean);

    ordered.forEach(pl => {
      const visibleCount = pl.id === ALL_ID ? state.db.library.length :
                           pl.id === FAVORITES_ID ? state.db.library.filter(t => t.favorite).length :
                           pl.id === INFODOSE_ID ? getInfodoseTracks().length :
                           (pl.trackIds || []).length;
      const btn = document.createElement("button");
      const isCadial = !!pl.cadial;
      let iconName;
      if (pl.id === ALL_ID) iconName = 'stack';
      else if (pl.id === FAVORITES_ID) iconName = 'heart';
      else if (pl.id === INFODOSE_ID) iconName = 'disc';
      else if (isCadial) iconName = 'spiral';
      else iconName = 'playlist';

      if (isCadial) btn.title = `[${pl.cadial.opcode}] ${pl.cadial.essencia} · ${pl.cadial.hz}Hz`;
      btn.className = `mini-chip ${state.db.activePlaylistId === pl.id ? "active" : ""} ${isCadial ? "cadial-chip" : ""}`;
      btn.onclick = () => setActivePlaylist(pl.id);

      btn.innerHTML = `
        ${createIconHTML(iconName)}
        <span>${pl.name}</span>
        <span class="opacity-60">(${visibleCount})</span>
      `;
      dom.playlistTabs.appendChild(btn);

      if (!pl.system && pl.id !== ALL_ID && pl.id !== FAVORITES_ID) {
        const del = document.createElement("button");
        del.className = "mini-chip";
        del.style.padding = "0.55rem 0.7rem";
        del.title = "Remover playlist";
        del.onclick = (e) => { e.stopPropagation(); deletePlaylist(pl.id); };
        del.innerHTML = createIconHTML('trash');
        dom.playlistTabs.appendChild(del);
      }
    });
  }

  function renderDestinationSelect() {
    if (!dom.destinationSelect) return;
    const prev = dom.destinationSelect.value || state.db.activePlaylistId || ALL_ID;
    const custom = state.db.playlists.filter(p => !p.system && p.id !== ALL_ID && p.id !== FAVORITES_ID);
    dom.destinationSelect.innerHTML =
      `<option value="${ALL_ID}">Todas</option>` +
      `<option value="${FAVORITES_ID}">Favoritos</option>` +
      custom.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
    if ([ALL_ID, FAVORITES_ID, ...custom.map(p => p.id)].includes(prev)) dom.destinationSelect.value = prev;
    else dom.destinationSelect.value = state.db.activePlaylistId || ALL_ID;
  }

  function renderPlaylist() {
    if (!dom.playlistContainer) return;
    const visible = getVisibleTracks();
    const active = getActivePlaylist();
    dom.playlistContainer.innerHTML = "";

    if (active?.cadial) {
      const banner = document.createElement("div");
      banner.style.cssText = "padding: 16px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); margin-bottom: 12px;";
      banner.innerHTML = `
        <p style="font-size: 10px; color: var(--muted, #a0a0a0); text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 4px 0;">
          ${active.cadial.opcode} · D${active.cadial.rung} · ${active.cadial.hz}Hz
        </p>
        <p style="font-size: 12px; color: #fff; font-weight: 600; margin: 0;">${active.cadial.essencia}</p>
        <p style="font-size: 10px; color: var(--muted, #a0a0a0); font-style: italic; margin: 4px 0 0 0;">"${active.cadial.frase}"</p>
      `;
      dom.playlistContainer.appendChild(banner);
    }

    if (!visible.length) {
      const empty = document.createElement("div");
      empty.style.cssText = "padding: 20px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05); text-align: center; margin-top: 10px;";
      empty.innerHTML = `
        <div style="color: var(--primary, #00d2ff); font-size: 28px; margin-bottom: 8px; display: flex; justify-content: center;">${createIconHTML('disc')}</div>
        <h4 style="font-size: 14px; font-weight: bold; color: #fff; margin: 0 0 4px 0;">Sem faixas aqui</h4>
        <p style="font-size: 11px; color: var(--muted, #a0a0a0); margin: 0;">Adicione um link, crie uma playlist ou marque favoritos.</p>
      `;
      dom.playlistContainer.appendChild(empty);
      return;
    }

    const useCarousel = active.id === ALL_ID && (state.currentCategory === "geral" || state.currentCategory === "arquetipos");
    if (useCarousel) renderGroupedCarousel(visible);
    else renderFlatList(visible);
  }

  function renderFlatList(visible) {
    visible.forEach(t => {
      const activeItem = t.id === state.currentTrackId;
      const item = document.createElement("div");
      item.className = `flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition ${
        activeItem ? "bg-[var(--primary)]/20 border border-[var(--primary)]/30" : "bg-white/5 hover:bg-white/10"
      }`;

      const favIcon = t.favorite ? 'heart-fill' : 'heart';
      const favClass = t.favorite ? 'active' : '';
      const waveformHTML = activeItem && state.isPlaying ? createIconHTML('waveform') : '';

      item.innerHTML = `
        <img src="${t.cover}" onerror="this.onerror=null;this.src='https://picsum.photos/100';" class="w-10 h-10 rounded-lg object-cover border border-white/10">
        <div class="flex-1 overflow-hidden min-w-0">
          <h5 class="text-xs font-bold text-white truncate">${t.name}</h5>
          <p class="text-[10px] text-[var(--muted)] truncate">${t.artist}</p>
        </div>
        <button class="item-action fav ${favClass}" title="Favoritar" onclick="event.stopPropagation(); toggleFavorite('${t.id}')">${createIconHTML(favIcon)}</button>
        <button class="item-action add" title="Adicionar à playlist escolhida" onclick="event.stopPropagation(); quickAddToSelectedPlaylist('${t.id}')">${createIconHTML('plus')}</button>
        <button class="item-action" title="Excluir" onclick="event.stopPropagation(); removeTrack('${t.id}')">${createIconHTML('trash')}</button>
        ${activeItem && state.isPlaying ? `<span class="ml-1">${waveformHTML}</span>` : ""}
      `;
      item.onclick = () => loadAndPlayById(t.id);
      dom.playlistContainer.appendChild(item);
    });
  }

  function renderGroupedCarousel(visible) {
    const groups = new Map();
    visible.forEach(t => {
      let key, label, sub;
      if (state.currentCategory === "arquetipos") {
        const arq = findArchetypeForTrack(t);
        key = arq ? arq.id : "_outros";
        label = arq ? arq.nome : "Outros";
        sub = arq ? arq.essencia : "";
      } else {
        const artist = (t.artist || "Desconhecido").trim();
        key = artist.toLowerCase();
        label = artist;
        sub = "";
      }
      if (!groups.has(key)) groups.set(key, { label, sub, items: [] });
      groups.get(key).items.push(t);
    });

    groups.forEach(({ label, sub, items }) => {
      const row = document.createElement("div");
      row.className = "carrossel-linha";
      const titleEl = document.createElement("div");
      titleEl.className = "carrossel-titulo";
      titleEl.innerHTML = `<span>${label}${sub ? ` — ${sub}` : ""}</span><span class="opacity-60">${items.length}</span>`;
      row.appendChild(titleEl);
      const trilho = document.createElement("div");
      trilho.className = "carrossel-trilhos";
      items.forEach(t => {
        const isActive = t.id === state.currentTrackId;
        const card = document.createElement("div");
        card.className = `carrossel-cartao ${isActive ? "ativo" : ""}`;
        card.innerHTML = `
          <img src="${t.cover}" onerror="this.onerror=null;this.src='https://picsum.photos/100';">
          <h5 class="text-truncate">${t.name}</h5>
          <p class="text-truncate">— ${t.artist}</p>
        `;
        card.onclick = () => loadAndPlayById(t.id);
        trilho.appendChild(card);
      });
      row.appendChild(trilho);
      dom.playlistContainer.appendChild(row);
    });
  }

  function renderEverything() {
    renderTabs();
    renderDestinationSelect();
    renderPlaylist();
    const current = state.currentTrackId ? getTrackById(state.currentTrackId) : null;
    syncPreviewAndMain(current);
    syncIcons();
    updateVisualizerButton();
  }

  function updateWidgetState(newState) {
    if (!dom.widget) return;
    state.widgetState = newState;
    dom.widget.className = `state-${newState}`;
    const contents = { ball: dom.ball, preview: dom.preview, footer: dom.footer, full: dom.full };
    Object.values(contents).forEach(el => { if (el) el.classList.add("hidden-content"); });
    if (contents[newState]) contents[newState].classList.remove("hidden-content");

    if (newState === "ball") {
      dom.widget.style.left = `${state.currentX}px`;
      dom.widget.style.top = `${state.currentY}px`;
      dom.widget.style.transform = "none";
      dom.widget.style.bottom = "auto";
      dom.widget.style.width = "";
      dom.widget.style.height = "";
    } else if (newState === "preview") {
      dom.widget.style.left = state.currentX < window.innerWidth/2 ? "10px" : `${window.innerWidth - 250}px`;
      dom.widget.style.top = `${state.currentY}px`;
      dom.widget.style.transform = "none";
      dom.widget.style.bottom = "auto";
      dom.widget.style.width = "240px";
      dom.widget.style.height = "78px";
    } else if (newState === "full") {
      dom.widget.style.left = "50%";
      dom.widget.style.top = "50%";
      dom.widget.style.transform = "translate(-50%, -50%)";
      dom.widget.style.bottom = "auto";
      dom.widget.style.width = "min(90vw, 600px)";
      dom.widget.style.height = "min(80vh, 700px)";
    } else if (newState === "footer") {
      dom.widget.style.transform = "none";
      dom.widget.style.left = "0";
      dom.widget.style.top = "auto";
      dom.widget.style.bottom = "0";
      dom.widget.style.width = "100%";
      dom.widget.style.height = "80px";
    }
  }

  function initDrag() {
    if (!dom.widget) return;
    const handleEls = [dom.ball, ...document.querySelectorAll(".drag-header")].filter(Boolean);
    let initialX = 0, initialY = 0, dragStartY = 0;
    let startedFromState = "ball";

    const onStart = (e) => {
      if (e.target.closest("button, input, select, textarea")) return;

      state.isDragging = false;
      startedFromState = state.widgetState;

      const rect = dom.widget.getBoundingClientRect();
      state.currentX = rect.left;
      state.currentY = rect.top;
      dom.widget.style.transform = "none";
      dom.widget.style.bottom = "auto";
      dom.widget.style.left = `${state.currentX}px`;
      dom.widget.style.top = `${state.currentY}px`;

      const touch = e.type === "touchstart" ? e.touches[0] : e;
      initialX = touch.clientX - state.currentX;
      initialY = touch.clientY - state.currentY;
      dragStartY = touch.clientY;
      dom.widget.style.transition = "none";
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onEnd);
      document.addEventListener("touchmove", onMove, { passive: false });
      document.addEventListener("touchend", onEnd);
    };
    const onMove = (e) => {
      const touch = e.type === "touchmove" ? e.touches[0] : e;
      const movedEnough = Math.abs(touch.clientY - dragStartY) > 6 || Math.abs((touch.clientX - initialX) - state.currentX) > 6;
      if (!state.isDragging && !movedEnough) return;
      state.isDragging = true;
      e.preventDefault();

      if (startedFromState === "full" || startedFromState === "footer") {
        dom.widget.style.width = "";
        dom.widget.style.height = "";
      }

      state.currentX = touch.clientX - initialX;
      state.currentY = touch.clientY - initialY;
      dom.widget.style.left = `${state.currentX}px`;
      dom.widget.style.top = `${state.currentY}px`;
    };
    const onEnd = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onEnd);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      dom.widget.style.transition = "";

      if (!state.isDragging) return;

      const deltaY = dragStartY - state.currentY;
      const droppedNearBottom = state.currentY > window.innerHeight - 140;

      if (droppedNearBottom) {
        updateWidgetState("footer");
      } else if (deltaY > 50 && startedFromState === "ball") {
        updateWidgetState("preview");
      } else {
        updateWidgetState("ball");
      }
    };
    handleEls.forEach(h => {
      h.addEventListener("mousedown", onStart);
      h.addEventListener("touchstart", onStart);
    });
  }

  // ===== PLAYBACK =====
  function ensureYTPlayer() {
    if (state.ytPlayer) {
      if (state.ytReady) return state.ytPlayer;
      return state.ytPlayer;
    }
    if (!dom.ytContainer) {
      console.warn("YT container não encontrado");
      return null;
    }
    state.ytReady = false;
    state.ytPlayer = new YT.Player(dom.ytContainer, {
      height: "100%",
      width: "100%",
      videoId: "",
      playerVars: { autoplay: 0, playsinline: 1, modestbranding: 1, rel: 0 },
      events: {
        onReady: (e) => {
          console.log("YouTube player ready");
          state.ytReady = true;
          if (state.pendingTrackId) {
            const track = getTrackById(state.pendingTrackId);
            if (track) {
              loadAndPlayById(state.pendingTrackId);
              state.pendingTrackId = null;
            }
          }
          syncIcons();
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.ENDED) {
            playNext();
          }
          state.isPlaying = (e.data === YT.PlayerState.PLAYING);
          syncIcons();
        },
        onError: (e) => {
          console.error("YouTube player error:", e);
          state.ytReady = false;
        }
      }
    });
    return state.ytPlayer;
  }

  function playYT(track) {
    if (!track) return;
    if (!state.ytReady) {
      state.pendingTrackId = track.id;
      if (!state.ytPlayer) ensureYTPlayer();
      return;
    }
    const player = state.ytPlayer;
    if (!player) { console.warn("Player não disponível"); return; }
    try {
      if (track.type === "youtube_playlist" && track.playlistId) {
        player.loadPlaylist({ list: track.playlistId, index: 0 });
      } else {
        player.loadVideoById(track.id);
      }
      player.playVideo();
      state.isPlaying = true;
    } catch (e) {
      console.error("Erro ao carregar vídeo YouTube:", e);
      state.ytReady = false;
      state.ytPlayer = null;
      state.pendingTrackId = track.id;
      ensureYTPlayer();
    }
    syncIcons();
  }

  function playSC(url) {
    if (!dom.scContainer) return;
    dom.scContainer.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.id = 'sc-frame';
    iframe.allow = 'autoplay';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&visual=false`;
    dom.scContainer.appendChild(iframe);
    state.scWidget = SC.Widget('sc-frame');
    state.scWidget.bind(SC.Widget.Events.READY, () => {
      state.scWidget.play();
      state.isPlaying = true;
      syncIcons();
    });
    state.scWidget.bind(SC.Widget.Events.FINISH, () => playNext());
    state.scWidget.bind(SC.Widget.Events.PLAY, () => {
      state.isPlaying = true;
      syncIcons();
    });
    state.scWidget.bind(SC.Widget.Events.PAUSE, () => {
      state.isPlaying = false;
      syncIcons();
    });
    state.scWidget.bind(SC.Widget.Events.ERROR, (e) => {
      console.error('Erro no widget SoundCloud:', e);
      setTimeout(() => {
        if (dom.scContainer) {
          dom.scContainer.innerHTML = '';
          playSC(url);
        }
      }, 1000);
    });
  }

  function loadAndPlayById(trackId) {
    const track = getTrackById(trackId);
    if (!track) return;
    state.currentTrackId = trackId;
    state.activeEngine = track.type;
    state.sentToGlobal = false;   // nova faixa, ainda não enviada

    try { dom.audio?.pause(); dom.audio?.removeAttribute('src'); dom.audio?.load(); } catch(e) {}
    try { if (state.ytPlayer && state.ytPlayer.pauseVideo) state.ytPlayer.pauseVideo(); } catch(e) {}
    try { if (state.scWidget) { state.scWidget.pause(); if (dom.scContainer) dom.scContainer.innerHTML = ''; } } catch(e) {}

    syncPreviewAndMain(track);

    if (track.type === "youtube" || track.type === "youtube_playlist") {
      if (typeof YT === 'undefined' || typeof YT.Player === 'undefined') {
        console.warn("API YouTube não carregada, aguardando...");
        setTimeout(() => loadAndPlayById(trackId), 300);
        return;
      }
      ensureYTPlayer();
      playYT(track);
    } else if (track.type === "soundcloud") {
      playSC(track.url);
    } else if (track.type === "local") {
      if (!dom.audio) return;
      const src = track.blob ? URL.createObjectURL(track.blob) : track.url;
      dom.audio.src = src;
      dom.audio.play().catch(() => alert("Clique em Play para iniciar o áudio local (bloqueio do navegador)."));
      state.isPlaying = true;
      syncIcons();
    }

    renderEverything();
  }

  function togglePlay(e) {
    if (e) e.stopPropagation();
    const visible = getVisibleTracks();
    if (!visible.length) return;
    if (!state.currentTrackId) { loadAndPlayById(visible[0].id); return; }
    const current = getTrackById(state.currentTrackId);
    if (!current) { loadAndPlayById(visible[0].id); return; }

    if (state.isPlaying) {
      if (["youtube", "youtube_playlist"].includes(state.activeEngine) && state.ytPlayer && state.ytReady) {
        try { state.ytPlayer.pauseVideo(); } catch(e) {}
      } else if (state.activeEngine === "soundcloud" && state.scWidget) {
        state.scWidget.pause();
      } else {
        dom.audio?.pause();
      }
      state.isPlaying = false;
    } else {
      if (["youtube", "youtube_playlist"].includes(state.activeEngine) && state.ytPlayer && state.ytReady) {
        try { state.ytPlayer.playVideo(); } catch(e) {}
      } else if (state.activeEngine === "soundcloud" && state.scWidget) {
        state.scWidget.play();
      } else {
        dom.audio?.play();
      }
      state.isPlaying = true;
    }
    syncIcons();
  }

  function playNext() {
    const visible = getVisibleTracks();
    if (!visible.length) return;
    const idx = state.currentTrackId ? visible.findIndex(t => t.id === state.currentTrackId) : -1;
    const next = visible[(idx + 1) % visible.length];
    if (next) loadAndPlayById(next.id);
  }

  function playPrev() {
    const visible = getVisibleTracks();
    if (!visible.length) return;
    const idx = state.currentTrackId ? visible.findIndex(t => t.id === state.currentTrackId) : 0;
    const prev = visible[(idx - 1 + visible.length) % visible.length];
    if (prev) loadAndPlayById(prev.id);
  }

  // ===== PLAYLIST MANAGEMENT =====
  function setActivePlaylist(id) {
    state.db.activePlaylistId = id;
    DB.save(state.db);
    renderEverything();
  }

  function createPlaylist() {
    if (!dom.newPlaylistInput) return;
    const name = dom.newPlaylistInput.value.trim();
    if (!name) return;
    const exists = state.db.playlists.some(p => p.name.toLowerCase() === name.toLowerCase());
    if (exists) return alert("Já existe uma playlist com esse nome.");
    state.db.playlists.push({ id: uid("pl"), name, system: false, trackIds: [], cadial: null });
    dom.newPlaylistInput.value = "";
    DB.save(state.db);
    renderEverything();
  }

  function deletePlaylist(playlistId) {
    const playlist = getPlaylistById(playlistId);
    if (!playlist || playlist.system) return;
    if (!confirm(`Remover a playlist "${playlist.name}"?`)) return;
    state.db.playlists = state.db.playlists.filter(p => p.id !== playlistId);
    if (state.db.activePlaylistId === playlistId) state.db.activePlaylistId = ALL_ID;
    DB.save(state.db);
    renderEverything();
  }

  function toggleFavorite(trackId) {
    const track = getTrackById(trackId);
    if (!track) return;
    track.favorite = !track.favorite;
    DB.save(state.db);
    renderEverything();
  }

  function addTrackToPlaylist(trackId, playlistId) {
    const playlist = getPlaylistById(playlistId);
    const track = getTrackById(trackId);
    if (!track || !playlist) return;
    if (playlist.id === ALL_ID) {
      state.db.activePlaylistId = ALL_ID;
    } else if (playlist.id === FAVORITES_ID) {
      track.favorite = true;
      state.db.activePlaylistId = FAVORITES_ID;
    } else if (playlist.id === INFODOSE_ID) {
      state.db.activePlaylistId = INFODOSE_ID;
    } else {
      if (!playlist.trackIds.includes(trackId)) playlist.trackIds.unshift(trackId);
      state.db.activePlaylistId = playlist.id;
    }
    DB.save(state.db);
    renderEverything();
  }

  function quickAddToSelectedPlaylist(trackId) {
    if (!dom.destinationSelect) return;
    addTrackToPlaylist(trackId, dom.destinationSelect.value);
  }

  function removeTrack(trackId) {
    const active = getActivePlaylist();
    const track = getTrackById(trackId);
    if (!track) return;
    if (active.id === FAVORITES_ID) {
      track.favorite = false;
    } else if (active.id === ALL_ID) {
      state.db.library = state.db.library.filter(t => t.id !== trackId);
      state.db.playlists.forEach(p => {
        if (Array.isArray(p.trackIds)) p.trackIds = p.trackIds.filter(id => id !== trackId);
      });
      if (state.currentTrackId === trackId) { state.currentTrackId = null; }
      if (track.type === 'local') KoduxAudioIDB.remove(trackId);
    } else {
      active.trackIds = (active.trackIds || []).filter(id => id !== trackId);
      if (state.currentTrackId === trackId) { state.currentTrackId = null; }
    }
    DB.save(state.db);
    renderEverything();
  }

  function findExistingTrackByUrl(url, type, id) {
    if (type === "youtube" && id) return state.db.library.find(t => t.type === "youtube" && t.id === id) || null;
    if (type === "youtube_playlist" && id) return state.db.library.find(t => t.type === "youtube_playlist" && t.playlistId === id) || null;
    if (type === "soundcloud") {
      const norm = normalizeUrl(url);
      return state.db.library.find(t => t.type === "soundcloud" && normalizeUrl(t.url) === norm) || null;
    }
    return state.db.library.find(t => normalizeUrl(t.url) === normalizeUrl(url)) || null;
  }

  function normalizeAndInsertToLibrary(track) {
    const normalized = normalizeTrack(track);
    const existing = findExistingTrackByUrl(normalized.url, normalized.type, normalized.id || normalized.playlistId);
    if (existing) {
      existing.name       = normalized.name       || existing.name;
      existing.artist     = normalized.artist     || existing.artist;
      existing.cover      = normalized.cover      || existing.cover;
      existing.playlistId = normalized.playlistId || existing.playlistId;
      if (normalized.type === "local" && normalized.blob) existing.blob = normalized.blob;
      return existing;
    }
    state.db.library.unshift(normalized);
    return normalized;
  }

  async function buildTrackFromUrl(url, base = {}) {
    const cleanUrl = normalizeUrl(url);
    if (!cleanUrl) throw new Error("Link vazio.");
    const track = {
      id:         base.id     || uid(),
      type:       base.type   || "local",
      url:        cleanUrl,
      name:       base.name   || "Carregando...",
      artist:     base.artist || "Web",
      cover:      base.cover  || "https://picsum.photos/100",
      blob:       base.blob   || null,
      favorite:   !!base.favorite,
      playlistId: base.playlistId || null,
      cadial:     base.cadial || null
    };
    const ytId     = extractYouTubeId(cleanUrl);
    const ytListId = extractYouTubePlaylistId(cleanUrl);
    const isYT = cleanUrl.includes("youtube.com") || cleanUrl.includes("youtu.be") || cleanUrl.includes("youtube-nocookie.com");
    const isSC = cleanUrl.includes("soundcloud.com") || cleanUrl.includes("on.soundcloud.com");

    if (isYT) {
      if (ytListId && !ytId) {
        track.type       = "youtube_playlist";
        track.playlistId = ytListId;
        track.name       = base.name   || "YouTube Playlist";
        track.artist     = base.artist || "YouTube";
        track.cover      = base.cover  || "https://picsum.photos/100";
        return normalizeTrack(track);
      }
      if (!ytId) throw new Error("Link YouTube inválido.");
      track.type  = "youtube";
      track.id    = ytId;
      track.cover = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
      try {
        const res  = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(cleanUrl)}`);
        const data = await res.json();
        track.name   = data.title       || base.name   || "YouTube Track";
        track.artist = data.author_name || base.artist || "YouTube";
      } catch (e) {
        track.name   = base.name   || "YouTube Track";
        track.artist = base.artist || "YouTube";
      }
    } else if (isSC) {
      track.type = "soundcloud";
      try {
        const res  = await fetch(`https://soundcloud.com/oembed?url=${encodeURIComponent(cleanUrl)}&format=json`);
        const data = await res.json();
        track.name   = data.title         || base.name   || "SoundCloud Track";
        track.artist = data.author_name   || base.artist || "SoundCloud";
        track.cover  = data.thumbnail_url || base.cover  || "https://i1.sndcdn.com/artworks-default-t500x500.jpg";
      } catch (e) {
        track.name   = base.name   || "SoundCloud Track";
        track.artist = base.artist || "SoundCloud";
        track.cover  = base.cover  || "https://i1.sndcdn.com/artworks-default-t500x500.jpg";
      }
    } else {
      track.type   = base.type   || "local";
      track.name   = base.name   || cleanUrl.split("/").pop() || "Arquivo local";
      track.artist = base.artist || "Local";
    }
    return normalizeTrack(track);
  }

  async function hydratePreloadedTracks() {
    const preloadedUrls = new Set(PRELOADED.map(t => normalizeUrl(t.url)));
    let changed = false;
    for (let i = 0; i < state.db.library.length; i++) {
      const tr = state.db.library[i];
      if (!preloadedUrls.has(normalizeUrl(tr.url))) continue;
      try {
        const fresh = await buildTrackFromUrl(tr.url, tr);
        state.db.library[i] = { ...tr, ...fresh, id: tr.id };
        changed = true;
      } catch (e) {}
    }
    if (changed) { DB.save(state.db); renderEverything(); }
  }

  async function quickAddFromClipboard() {
    const drawer = document.getElementById("config-drawer");
    let pasted = "";
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        pasted = (await navigator.clipboard.readText() || "").trim();
      }
    } catch (e) {}
    const looksLikeUrl = /^https?:\/\//i.test(pasted);
    if (looksLikeUrl && dom.linkInput) {
      dom.linkInput.value = pasted;
      await addLink();
      return;
    }
    if (drawer) drawer.classList.add("open");
    if (dom.linkInput) dom.linkInput.focus();
  }

  function toggleConfigDrawer() {
    const drawer = document.getElementById("config-drawer");
    if (drawer) drawer.classList.toggle("open");
  }

  function setCategory(cat) {
    state.currentCategory = cat;
    ["geral", "infodose", "arquetipos"].forEach(c => {
      const btn = document.getElementById(`tab-${c}`);
      if (btn) btn.classList.toggle("active", c === cat);
    });
    renderEverything();
  }

  async function addLink() {
    const input = dom.linkInput;
    const destination = dom.destinationSelect;
    if (!input || !destination) return;
    const url = normalizeUrl(input.value.trim());
    if (!url) return;
    let newTrack;
    try {
      newTrack = await buildTrackFromUrl(url);
    } catch (e) {
      return alert(e.message || "Não consegui ler esse link.");
    }
    const inserted = normalizeAndInsertToLibrary(newTrack);
    if (destination.value === FAVORITES_ID) {
      inserted.favorite = true;
    } else if (destination.value !== ALL_ID) {
      const playlist = getPlaylistById(destination.value);
      if (playlist && !playlist.trackIds.includes(inserted.id)) playlist.trackIds.unshift(inserted.id);
    }
    input.value = "";
    DB.save(state.db);
    renderEverything();
  }

  async function importLocalFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    for (const file of files) {
      if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|m4a)$/i.test(file.name)) continue;
      const track = normalizeTrack({
        type: 'local',
        name: file.name.replace(/\.[^.]+$/, ''),
        artist: 'Importado',
        cover: 'https://picsum.photos/100',
        blob: file
      });
      state.db.library.unshift(track);
      await KoduxAudioIDB.put(track.id, file);
    }
    DB.save(state.db);
    renderEverything();
  }

  function openFullFromPreview(e) { if (e) e.stopPropagation(); updateWidgetState("full"); }
  function collapseToBall(e) {
    if (e) e.stopPropagation();
    if (state.widgetState === "full" || state.widgetState === "footer") {
        updateWidgetState("preview");
    } else {
        updateWidgetState("ball");
    }
  }

  function handleClickOutside(e) {
    if (state.widgetState === "preview" && dom.widget && !dom.widget.contains(e.target)) {
      updateWidgetState("ball");
    }
  }

  function toast(msg) {
    const toastContainer = document.getElementById('di_toast') || (() => {
      const d = document.createElement('div');
      d.id = 'di_toast';
      d.className = 'fixed top-28 left-1/2 -translate-x-1/2 z-[300] pointer-events-none flex flex-col items-center gap-2';
      document.body.appendChild(d);
      return d;
    })();
    const el = document.createElement('div');
    el.className = "v-pill bg-black/60 border-white/10 backdrop-blur-xl text-xs shadow-2xl";
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  // ===== INICIALIZAÇÃO =====
  let initialized = false;
  function initKoduxPlayer() {
    if (initialized) return;
    initialized = true;
    initDOM();
    if (!dom.widget) {
      console.warn("KODUX Player: widget não encontrado.");
      return;
    }
    state.db = DB.init(ARCHETYPES, PRELOADED);

    global.openFullFromPreview = openFullFromPreview;
    global.updateWidgetState = updateWidgetState;
    global.togglePlay = togglePlay;
    global.playNext = playNext;
    global.playPrev = playPrev;
    global.addLink = addLink;
    global.quickAddFromClipboard = quickAddFromClipboard;
    global.toggleConfigDrawer = toggleConfigDrawer;
    global.setCategory = setCategory;
    global.collapseToBall = collapseToBall;
    global.toggleFavorite = toggleFavorite;
    global.removeTrack = removeTrack;
    global.quickAddToSelectedPlaylist = quickAddToSelectedPlaylist;
    global.createPlaylist = createPlaylist;
    global.importLocalFiles = importLocalFiles;
    

    global.onYouTubeIframeAPIReady = function() {
      console.log("YouTube API ready");
    };

    if (typeof YT === 'undefined' || typeof YT.Player === 'undefined') {
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
        console.log("YouTube API script carregado");
      }
    } else {
      if (typeof global.onYouTubeIframeAPIReady === 'function') {
        global.onYouTubeIframeAPIReady();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    dom.widget.addEventListener("click", (e) => {
      if (state.isDragging) return;
      if (state.widgetState === "ball") updateWidgetState("preview");
    });

    dom.ball.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      openVisualizer(e);
    });

    if (dom.localAudioInput) {
      dom.localAudioInput.addEventListener('change', (e) => {
        importLocalFiles(e.target.files);
        e.target.value = '';
      });
    }

    initDrag();
    renderEverything();
    updateWidgetState("ball");
    hydratePreloadedTracks();

    DB.hydrateLocalBlobs(state.db).then(() => renderEverything());

    console.log("⚫ KODUX Player + Global-Player integrados (com indicador visual).");
  }

  global.initKoduxPlayer = initKoduxPlayer;

})(window);

document.addEventListener('DOMContentLoaded', () => {
  if (typeof initKoduxPlayer === 'function') {
    initKoduxPlayer();
  }
});
