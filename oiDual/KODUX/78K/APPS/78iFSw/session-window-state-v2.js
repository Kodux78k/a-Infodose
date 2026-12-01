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
    if (action === 'collapse') {
      e.preventDefault(); e.stopImmediatePropagation();
      const previous = modeOf(win);
      if (modeOf(win) === 'maximized') {
        win.classList.remove('maximized','mode-maximized','mode-fullscreen','collapsed');
        win.classList.add('peeked'); win.dataset.mode='docked'; win.dataset.presentation='peeked';
      } else if (win.classList.contains('peeked')) {
        win.classList.remove('peeked'); win.classList.add('collapsed'); win.dataset.presentation='collapsed';
      } else {
        win.classList.toggle('collapsed'); win.classList.remove('peeked'); win.dataset.presentation=win.classList.contains('collapsed')?'collapsed':'';
      }
      sync(win, previous, 'control-collapse');
    }
    else if (action === 'minimize') { e.preventDefault(); e.stopImmediatePropagation(); minimize(win,'control'); }
    else if (action === 'maximize') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (win.classList.contains('minimized')) return restore(win,'control');
      if (modeOf(win) === 'maximized') {
        const previous = modeOf(win);
        win.classList.remove('maximized','mode-maximized','mode-fullscreen');
        win.classList.add('collapsed');
        win.dataset.mode = 'docked';
        win.dataset.presentation = 'collapsed';
        if (document.fullscreenElement === win) document.exitFullscreen?.().catch?.(()=>{});
        sync(win, previous, 'control-collapse');
      } else {
        win.classList.remove('collapsed');
        win.dataset.presentation = '';
        setMaximized(win,'control');
      }
    }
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

  function addResizeButton(win) {
    if (!win || win.classList.contains('tab-switcher-overlay')) return;
    win.querySelector('[data-action="resize-mode"]')?.remove();
  }
  document.querySelectorAll('.session-window').forEach(addResizeButton);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType !== 1) return;
    if (node.matches?.('.session-window')) addResizeButton(node);
    node.querySelectorAll?.('.session-window').forEach(addResizeButton);
  }))).observe(document.getElementById('stackWrap') || document.body,{childList:true,subtree:true});

  global.SessionWindowV2 = { getState(id){const win=byId(id); return win ? {id,mode:modeOf(win),minimized:win.classList.contains('minimized'),restoreMode:win.dataset.restoreMode||null} : null;}, minimizeWindow:id=>minimize(byId(id),'api'), restoreWindow:id=>restore(byId(id),'api'), resizeAction };
})(window, document);
