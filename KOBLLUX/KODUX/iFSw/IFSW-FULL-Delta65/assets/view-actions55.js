
/* Δ55 · per-tab tools; native actions and one speech queue. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const cache = new WeakMap();
  const prefix = 'data:text/html;charset=utf-8,';
  function hasTools(tab) {
    if (!tab || !tab.url?.startsWith(prefix)) return false;
    const old = cache.get(tab);
    if (old?.url === tab.url) return old.value;
    let value = false;
    try {
      const doc = new DOMParser().parseFromString(decodeURIComponent(tab.url.slice(prefix.length)), 'text/html');
      value = doc.documentElement.hasAttribute('data-ifsw-beauty') && !!doc.querySelector('.d41-book-tools');
    } catch {}
    cache.set(tab, {url:tab.url, value});
    return value;
  }
  const actions = [ ['copyLink','Copiar link'], ['d41_read','▷ Ler'], ['ttsStop','■ Parar'], ['ttsPrev','‹'], ['ttsNext','›'], ['soneto','♬ Soneto'], ['d41_copy','Copiar'], ['d41_download','↓ Original'], ['d41_workspace','Workspace'] ];
  function allowedActions(tab) {
    if (!tab) return [];
    if (hasTools(tab)) return actions.filter(([action]) => action !== 'copyLink').map(([action]) => action);
    if (tab.kind === 'document' && tab.format === 'html' && (tab.docId || typeof tab.originalText === 'string')) return ['d41_copy','d41_download'];
    if (/^https?:\/\//i.test(tab.url || '')) return ['copyLink'];
    return [];
  }
  function update(win) {
    const hdr = win.querySelector('.win-hdr');
    if (!hdr) return;
    let bar = hdr.querySelector('.d55-view-actions');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'd55-view-actions';
      bar.setAttribute('role','group');
      bar.setAttribute('aria-label','Controles da aba ativa');
      bar.setAttribute('data-tts-ignore','');
      bar.addEventListener('click', e => e.stopPropagation());
      hdr.append(bar);
      for (const [action,label] of actions) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = label; btn.title = label;
        btn.dataset.d55Action = action;
        btn.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          const tab = C.getActiveTab(win), frame = win.querySelector('.win-frame');
          if (!frame || !tab || !allowedActions(tab).includes(action)) return;
          if (action === 'copyLink') { C.copyTabUrl(tab.url).then(ok=>window.toast?.(ok?'Link copiado.':'Clipboard indisponível.')); return; }
          if (['d41_read','soneto','d41_workspace'].includes(action)) {
            if (!C.frameBridge.headerAction(frame,action)) window.toast?.('Documento ainda não está pronto.');
          } else window.KOBBookActions?.handle(frame,{action});
        });
        bar.append(btn);
      }
    }
    const visible = allowedActions(C.getActiveTab(win));
    for (const button of bar.children) { const hidden = !visible.includes(button.dataset.d55Action); if(button.hidden !== hidden) button.hidden = hidden; }
    const enabled = visible.length > 0;
    if (bar.hidden === enabled) bar.hidden = !enabled;
    const speech = window.KOBLLUX;
    const soneto = speech?.state?.isSpeaking && window.__sonetoDocPlaying ? window.__d55SonetoOwner : null;
    const reader = speech?.state?.reading && speech.readingSessionId?.() === win.id ? speech.readingTabId?.() : null;
    for (const chip of hdr.querySelectorAll('.d51-tab')) {
      const speaking = chip.dataset.tabId === reader || (soneto?.sessionId === win.id && chip.dataset.tabId === soneto.tabId);
      const val = String(!!speaking);
      if (chip.dataset.speaking !== val) chip.dataset.speaking = val;
    }
  }
  let queued = false;
  function refresh() {
    queued=false;
    if(!C.state.booted)return;
    const owner=window.__d55SonetoOwner;
    if (window.__sonetoDocPlaying && owner) {
      const session=C.getWin(owner.sessionId);
      if(!session || !C.getTabData(session).tabs.some(t=>t.id===owner.tabId)) window.KOBLLUX?.stopSpeech();
    }
    C.stackWrap.querySelectorAll(':scope > .session-window').forEach(update);
  }
  function schedule(){ if(!queued){queued=true;requestAnimationFrame(refresh);} }
  new MutationObserver(schedule).observe(C.stackWrap,{subtree:true,childList:true});
  for (const event of ['ifsw:ready','ifsw:tabs-change','session:restored','dual:tts-change']) window.addEventListener(event,schedule);
  // Poll actual speech state, not the global TTS enabled toggle.
  setInterval(()=>{if(!document.hidden)schedule();},350);
  schedule();
})();

