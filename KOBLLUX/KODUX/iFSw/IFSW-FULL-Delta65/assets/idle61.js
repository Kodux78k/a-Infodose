/* Δ61 · Idle por elemento; independente de scroll do documento. */
(() => {
  'use strict';
  if (window.IFSWIdleFleet) return;
  const config = { backgroundAfter: 3600, idleAfter: 7800 };
  const records = new Map();
  let observer;
  let queued = false;
  let ready = false;
  const events = ['pointerdown', 'pointerenter', 'pointermove',
                  'touchstart', 'wheel', 'focusin', 'focusout', 'keydown'];

  function keyboardFocus(node) {
    try { return node.matches(':focus-visible') || !!node.querySelector(':focus-visible'); }
    catch { return false; }
  }

  function wake(node) {
    const record = records.get(node);
    if (!record) return;
    clearTimeout(record.soft);
    clearTimeout(record.idle);
    node.dataset.ifIdle = 'active';
    if (keyboardFocus(node)) return;
    record.soft = setTimeout(() => {
      if (node.isConnected && !keyboardFocus(node)) node.dataset.ifIdle = 'soft';
    }, config.backgroundAfter);
    record.idle = setTimeout(() => {
      if (node.isConnected && !keyboardFocus(node)) node.dataset.ifIdle = 'idle';
    }, config.idleAfter);
  }

  function bindIdle(node) {
    if (!node || records.has(node)) return;
    const record = { soft: 0, idle: 0, lastMove: 0 };
    record.activity = event => {
      if (event.type === 'pointermove') {
        const now = performance.now();
        if (now - record.lastMove < 180) return;
        record.lastMove = now;
      }
      if (event.type === 'focusout') queueMicrotask(() => wake(node));
      else wake(node);
    };
    records.set(node, record);
    for (const event of events) node.addEventListener(event, record.activity, { passive: true });
    wake(node);
  }

  function unbindIdle(node) {
    const record = records.get(node);
    if (!record) return;
    clearTimeout(record.soft);
    clearTimeout(record.idle);
    for (const event of events) node.removeEventListener(event, record.activity);
    delete node.dataset.ifIdle;
    records.delete(node);
  }

  function refresh() {
    queued = false;
    if (!ready) return;
    for (const node of records.keys()) if (!node.isConnected) unbindIdle(node);
    document.querySelectorAll('#main-header, #dock, #stackWrap > .session-window > .win-hdr').forEach(bindIdle);
  }
  function schedule() {
    if (queued || !ready) return;
    queued = true;
    requestAnimationFrame(refresh);
  }
  function gripWake(event) {
    const grip = event.target.closest?.('.d45-grip');
    const hdr = grip?.closest('.session-window')?.querySelector('.win-hdr');
    if (hdr) wake(hdr);
  }
  function visibilityWake() {
    if (!document.hidden) for (const node of records.keys()) wake(node);
  }
  function init() {
    if (ready) return;
    ready = true;
    refresh();
    observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.target.id === 'dock') wake(mutation.target);
        if ([...mutation.addedNodes, ...mutation.removedNodes].some(n =>
          n.nodeType === 1 && (n.matches('#stackWrap, .session-window, .win-hdr, #dock, #main-header') ||
          n.querySelector('#stackWrap, .session-window, .win-hdr, #dock, #main-header')))) schedule();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('pointerdown', gripWake, true);
    document.addEventListener('visibilitychange', visibilityWake);
  }
  window.IFSWIdleFleet = {
    refresh: schedule,
    wake: () => { for (const node of records.keys()) wake(node); },
    destroy() {
      ready = false;
      observer?.disconnect();
      document.removeEventListener('DOMContentLoaded', init);
      document.removeEventListener('pointerdown', gripWake, true);
      document.removeEventListener('visibilitychange', visibilityWake);
      for (const node of records.keys()) unbindIdle(node);
      delete window.IFSWIdleFleet;
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
