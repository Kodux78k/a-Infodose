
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
  const actions = [ ['copyLink','Copiar link'], ['d41_read','▷ Ler'], ['ttsStop','■ Parar'], ['ttsPrev','‹'], ['ttsNext','›'], ['soneto','♬ Soneto'], ['meta','Metacamada'], ['d41_copy','Copiar'], ['d41_download','↓ Original'] ];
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
      (hdr.querySelector('.d59-extra') || hdr).append(bar);
      for (const [action,label] of actions) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.textContent = label; btn.title = label;
        btn.dataset.d55Action = action;
        btn.setAttribute('aria-label',label);
        const icons = {"copyLink": "<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2\"/>", "d41_download": "<path d=\"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4\"/>", "d41_copy": "<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2\"/>"};
        const extraIcons={d41_read:'<path d="m8 5 12 7-12 7Z"/>',ttsStop:'<rect x="6" y="6" width="12" height="12" rx="1"/>',ttsPrev:'<path d="m15 5-7 7 7 7"/>',ttsNext:'<path d="m9 5 7 7-7 7"/>',soneto:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',meta:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>'};
        Object.assign(icons,extraIcons);
        if (icons[action]) {
          btn.classList.add('d56-icon');
          btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[action]+'</svg>';
        }
        btn.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          const tab = C.getActiveTab(win), frame = win.querySelector('.win-frame');
          if (!frame || !tab || !allowedActions(tab).includes(action)) return;
          if (action === 'copyLink') { C.copyTabUrl(tab.url).then(ok=>window.toast?.(ok?'Link copiado.':'Clipboard indisponível.')); return; }
          if (['d41_read','soneto','meta'].includes(action)) {
            if (!C.frameBridge.headerAction(frame,action)) window.toast?.('Documento ainda não está pronto.');
          } else window.KOBBookActions?.handle(frame,{action});
        });
        bar.append(btn);
      }
    }
    const extra=hdr.querySelector('.d59-extra');
    if(extra && bar.parentElement!==extra)extra.append(bar);
    const visible = allowedActions(C.getActiveTab(win)).filter(a=>a!=='copyLink'&&a!=='d41_copy');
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

