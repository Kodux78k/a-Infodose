/* KODUX SessionWindow · semantic monolithic override
   Carregar uma vez, depois do motor iFSw. Não cria Nebula import nem substitui seu input. */
(function (W, D) {
  'use strict';
  if (W.__KODUX_SESSION_SEMANTIC_OVERRIDE__) return;
  W.__KODUX_SESSION_SEMANTIC_OVERRIDE__ = true;

  var q = function (s, r) { return (r || D).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var mode = function (w) {
    return w.dataset.mode || (w.classList.contains('maximized') ? 'maximized' : 'docked');
  };
  var sync = function () {
    var max = !!q('.session-window.maximized:not(.minimized):not(.tab-switcher-overlay)');
    D.body.classList.toggle('has-maximized', max);
    if (W.syncShellMode) W.syncShellMode();
  };
  var emit = function (name, w, extra) {
    W.dispatchEvent(new CustomEvent(name, { detail: Object.assign({ id: w && w.id }, extra || {}) }));
  };

  function setDocked(w) {
    w.classList.remove('maximized', 'mode-maximized', 'mode-fullscreen');
    w.dataset.mode = 'docked';
    sync(); emit('session:mode-change', w, { mode: 'docked' });
  }
  function setMaximized(w) {
    w.classList.remove('collapsed', 'peeked', 'minimized', 'is-minimized');
    w.classList.add('maximized', 'mode-maximized');
    w.dataset.mode = 'maximized';
    sync(); emit('session:mode-change', w, { mode: 'maximized' });
  }
  function collapse(w) {
    var wasMax = mode(w) === 'maximized';
    if (wasMax) {
      w.classList.remove('maximized', 'mode-maximized', 'mode-fullscreen', 'collapsed');
      w.classList.add('peeked');
      w.dataset.mode = 'docked';
      w.dataset.presentation = 'peeked';
    } else if (w.classList.contains('peeked')) {
      w.classList.remove('peeked'); w.classList.add('collapsed');
      w.dataset.presentation = 'collapsed';
    } else {
      w.classList.toggle('collapsed');
      w.dataset.presentation = w.classList.contains('collapsed') ? 'collapsed' : '';
    }
    sync(); emit('session:presentation-change', w, { presentation: w.dataset.presentation || 'normal' });
  }
  function minimize(w) {
    if (!w || w.classList.contains('minimized')) return;
    w.dataset.restoreMode = mode(w) === 'maximized' ? 'maximized' : 'docked';
    w.classList.remove('maximized', 'mode-maximized', 'mode-fullscreen', 'peeked', 'collapsed');
    w.classList.add('minimized', 'is-minimized');
    sync(); emit('session:minimized', w, { restoreMode: w.dataset.restoreMode });
  }
  function restore(w) {
    if (!w) return;
    var m = w.dataset.restoreMode || 'docked';
    w.classList.remove('minimized', 'is-minimized');
    if (m === 'maximized') setMaximized(w); else setDocked(w);
    D.getElementById('dock-' + w.id)?.remove();
    emit('session:restored', w, { mode: m });
  }

  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.session-window .win-controls button[data-action]');
    if (!b) return;
    var w = b.closest('.session-window');
    if (!w) return;
    var a = b.dataset.action;
    if (a === 'maximize') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (w.classList.contains('minimized')) restore(w);
      else if (mode(w) === 'maximized') collapse(w);
      else setMaximized(w);
    } else if (a === 'collapse') {
      e.preventDefault(); e.stopImmediatePropagation(); collapse(w);
    } else if (a === 'minimize') {
      e.preventDefault(); e.stopImmediatePropagation(); minimize(w);
    }
  }, true);

  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#dock .dock-bubble');
    if (!b) return;
    var w = D.getElementById(b.id.replace(/^dock-/, ''));
    if (w) { e.preventDefault(); e.stopImmediatePropagation(); restore(w); }
  }, true);

  function bindResize(w, h, axis) {
    if (h.dataset.semanticBound === '1') return;
    h.dataset.semanticBound = '1';
    h.addEventListener('pointerdown', function (e) {
      if (w.classList.contains('minimized') || w.classList.contains('maximized')) return;
      var r = w.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
      var sw = r.width, sh = r.height;
      w.classList.add('resizing'); h.setPointerCapture?.(e.pointerId); e.preventDefault();
      function move(v) {
        if (axis.x) w.style.width = Math.max(280, Math.min(innerWidth, sw + v.clientX - sx)) + 'px';
        if (axis.y) w.style.height = Math.max(260, Math.min(innerHeight, sh + v.clientY - sy)) + 'px';
      }
      function up() { w.classList.remove('resizing'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); }
      addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up, { once: true });
    }, { passive: false });
  }
  function bind(w) {
    if (w.dataset.semanticBound === '1') return;
    w.dataset.semanticBound = '1';
    qa('.resize-y', w).forEach(function (h) { bindResize(w, h, { y: true }); });
    qa('.resize-x', w).forEach(function (h) { bindResize(w, h, { x: true }); });
    qa('.resize-corner', w).forEach(function (h) { bindResize(w, h, { x: true, y: true }); });
  }
  qa('.session-window').forEach(bind);
  new MutationObserver(function (ms) { ms.forEach(function (m) { qa('.session-window', m.target).forEach(bind); }); }).observe(D.body, { childList: true, subtree: true });
  W.KODUXSessionWindow = { bind: bind, setDocked: setDocked, setMaximized: setMaximized, collapse: collapse, minimize: minimize, restore: restore, sync: sync };
  sync();
})(window, document);
