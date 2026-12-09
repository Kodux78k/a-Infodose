

/* Δ51 · Gemini compact controls + native tab titles. Only grip controls density. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const records = new WeakMap();
  const variant = document.documentElement.dataset.d52Variant || 'fleet';
  // Δ53: the space belongs to navigation, not a second fleet.
  function syncFleet(win) {
    const hdr = win.querySelector('.win-hdr');
    const controls = hdr?.querySelector('.win-controls');
    const status = controls?.querySelector('.state-badge');
    if (!controls || !status) return;
    let extra=controls.querySelector('.d59-extra');
    if(!extra){extra=document.createElement('div');extra.className='d59-extra';extra.setAttribute('aria-label','Ações extras da sessão');extra.setAttribute('data-tts-ignore','');controls.insertBefore(extra,status);}
    const nativeTheme=controls.querySelector('#theme-dot2,.theme-dot:not(.d54-theme)');
    if(nativeTheme && nativeTheme.parentElement!==extra)extra.append(nativeTheme);
    hdr.querySelectorAll('.d52-fleet').forEach(node => node.remove());
    const nav = hdr.querySelector('.win-navrow');
    if (nav && nav.parentElement !== controls) controls.insertBefore(nav, status);
    let paste = controls.querySelector('.d53-paste');
    if (!paste) {
      paste = document.createElement('button');
      paste.type = 'button'; paste.className = 'd53-paste';
      paste.dataset.action = 'paste'; paste.dataset.dualAction = 'mente:paste';
      paste.setAttribute('data-tts-ignore','');
      paste.title = 'Colar rápido'; paste.setAttribute('aria-label', paste.title);
      paste.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1" fill="var(--panel-solid)"/><path d="M9 12h6m-6 4h6"/></svg>';
      paste.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (C.nebula?.pasteFromClipboard) C.nebula.pasteFromClipboard(win);
        else { C.state.activeWindow = win; document.getElementById('pasteGlobalBtn')?.click(); }
      });
      extra.append(paste);
    }
    let orb = controls.querySelector('.d53-arch');
    if (!orb) {
      orb = document.createElement('button');
      orb.type = 'button'; orb.className = 'd53-arch';
      orb.setAttribute('data-tts-ignore','');
      orb.innerHTML = '<span aria-hidden="true"></span>';
      orb.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        const api = window.KOBLLUX;
        if (api?.updateArchetype) api.updateArchetype((api.state?.archIdx || 0) + 1);
        paintOrb(orb);
      });
      extra.append(orb);
    }
    paintOrb(orb);
    if (!nativeTheme && !controls.querySelector('.d54-theme')) {
      const theme = document.createElement('button');
      theme.type = 'button';
      theme.className = 'd54-theme';
      theme.title = 'Alternar tema';
      theme.setAttribute('aria-label', theme.title);
      theme.setAttribute('data-tts-ignore','');
      theme.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></svg>';
      theme.addEventListener('click', event => {
        event.preventDefault(); event.stopPropagation();
        window.DualTheme?.toggle();
      });
      extra.append(theme);
    }
  }
  function paintOrb(orb) {
    const name = window.KOBProfile?.arch || document.body.dataset.voiceArch || 'dual';
    const label = 'Arquétipo: ' + name + ' · alternar';
    if (orb.title !== label) { orb.title = label; orb.setAttribute('aria-label', label); }
  }
  new MutationObserver(() => {
    C.stackWrap.querySelectorAll('.d53-arch').forEach(paintOrb);
  }).observe(document.body,{attributes:true,attributeFilter:['data-arch','data-voice-arch']});
  const signatures = new WeakMap();
  function syncTabs(win) {
    const rail = win.querySelector('.d51-tabs');
    if (!rail) return;
    const data = C.getTabData(win);
    const signature = JSON.stringify([data.activeId, data.tabs.map(t => [t.id,t.title])]);
    if (signatures.get(win) === signature) return;
    signatures.set(win, signature);
    rail.replaceChildren();
    for (const tab of data.tabs) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'd51-tab';
      const label = document.createElement('span');
      label.className = 'd55-tab-label';
      label.textContent = Array.from(tab.title || 'Aba').slice(0, 28).join('') + (Array.from(tab.title || 'Aba').length > 28 ? '…' : '');
      button.append(label);
      button.dataset.tabId = tab.id;
      button.title = tab.title || 'Aba';
      button.setAttribute('aria-current', String(data.activeId === tab.id));
      button.addEventListener('click', event => {
        event.stopPropagation();
        if (C.getTabData(win).activeId !== tab.id) C.setActiveTab(win, tab.id);
      });
      rail.append(button);
    }
    const input = win.querySelector('.win-urlbar');
    const active = C.getActiveTab(win);
    if (input && document.activeElement !== input && active && (active.kind === 'document' || active.url.startsWith('data:'))) {
      input.value = '';
      input.placeholder = active.title || 'Documento';
    }
  }
  const stage = win => win.classList.contains('d45-immersive') ? 2 : win.classList.contains('d49-compact') ? 1 : 0;
  function measure(win) {
    const hdr = win.querySelector('.win-hdr');
    if (!hdr || win.matches('.minimized,.collapsed,.d45-immersive')) return;
    const height = Math.ceil(hdr.getBoundingClientRect().height) + 8;
    const value = height + 'px';
    if (height > 8 && win.style.getPropertyValue('--d47-hdr') !== value) win.style.setProperty('--d47-hdr', value);
  }
  function setStage(win, value, save = true) {
    const next = Math.max(0, Math.min(2, value));
    const changed = stage(win) !== next;
    win.classList.toggle('d45-immersive', next === 2);
    win.classList.toggle('d49-compact', next === 1);
    const hdr = win.querySelector('.win-hdr');
    const grip = win.querySelector('.d45-grip');
    if (hdr) hdr.inert = next === 2 && !win.classList.contains('collapsed');
    if (grip) {
      grip.setAttribute('aria-expanded', String(next !== 2));
      grip.title = ['Completo · puxe para cima','Compacto · puxe para cima ou baixo','Imersivo · puxe para baixo'][next];
    }
    measure(win);
    if (changed && save) C.scheduleSave?.();
  }
  function attach(win) {
    const hdr = win.querySelector('.win-hdr');
    if (!hdr) return;
    if (records.has(win)) {
      const record = records.get(win);
      const controls = hdr.querySelector('.win-controls');
      const status = controls?.querySelector('.state-badge');
      const rail = hdr.querySelector('.d51-tabs');
      const nav = hdr.querySelector('.win-navrow');
      if (controls && status && variant === 'tabs' && rail && rail.parentElement !== controls) controls.insertBefore(rail,status);
      if (controls && status && variant === 'https' && nav && nav.parentElement !== controls) controls.insertBefore(nav,status);
      const max = win.classList.contains('maximized');
      if (record.max !== max) { record.max = max; setStage(win, 1); }
      if (win.classList.contains('collapsed') && stage(win) === 2) setStage(win,1);
      syncTabs(win);
      syncFleet(win);
      measure(win);
      return;
    }
    hdr.querySelectorAll('.d49-tab-details,.d45-pills').forEach(n => n.remove());
    const rail = document.createElement('div');
    rail.className = 'd51-tabs';
    rail.setAttribute('aria-label','Abas desta sessão');
    rail.addEventListener('click', e => e.stopPropagation());
    hdr.append(rail);
    const controls = hdr.querySelector('.win-controls');
    const status = controls?.querySelector('.state-badge');
    const nav = hdr.querySelector('.win-navrow');
    if (controls && status) {
      if (variant === 'tabs') controls.insertBefore(rail,status);
      if (variant === 'https' && nav) controls.insertBefore(nav,status);
    }
    syncTabs(win);
    syncFleet(win);
    const grip = document.createElement('button');
    grip.type = 'button'; grip.className = 'd45-grip';
    grip.setAttribute('aria-label','Recolher ou revelar header');
    grip.setAttribute('data-tts-ignore','');
    win.append(grip);
    let start = null, ignoreClickUntil = 0;
    grip.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      start = {y:e.clientY,id:e.pointerId};
      try { grip.setPointerCapture(e.pointerId); } catch {}
    });
    grip.addEventListener('pointerup', e => {
      if (!start || start.id !== e.pointerId) return;
      const dy = e.clientY - start.y; start = null;
      if (Math.abs(dy) >= 12) {
        ignoreClickUntil = performance.now() + 350;
        setStage(win,stage(win) + (dy < 0 ? 1 : -1));
      }
    });
    grip.addEventListener('pointercancel', () => {start=null;});
    grip.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (performance.now() >= ignoreClickUntil) setStage(win,(stage(win)+1)%3);
    });
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => measure(win)) : null;
    ro?.observe(hdr);
    records.set(win,{max:win.classList.contains('maximized'),ro});
    setStage(win,win.classList.contains('d45-immersive') ? 2 : 1,false);
  }
  let queued = false;
  function refresh() {
    queued = false;
    if (!C.state.booted) return;
    C.stackWrap.querySelectorAll(':scope > .session-window').forEach(attach);
  }
  function schedule() {if(!queued){queued=true;requestAnimationFrame(refresh);}}
  new MutationObserver(schedule).observe(C.stackWrap,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  for(const e of ['ifsw:ready','ifsw:tabs-change','session:restored']) window.addEventListener(e,schedule);
  window.Delta52Header = window.Delta51Header = window.Delta50Header = {setStage,stage};
  // Compatibilidade com frames antigos: scroll nunca altera o header.
  window.Delta49Header = {setStage,stage,scroll(){}};
  schedule();
  const profile = document.getElementById('drawerProfile');
  if (profile && !document.getElementById('d45-bio')) {
    const label = document.createElement('label'); label.textContent = 'Bio · identidade DI';
    const bio = document.createElement('textarea'); bio.id='d45-bio'; bio.maxLength=1000;
    try {bio.value=localStorage.getItem('di_bio')||'';}catch{}
    bio.addEventListener('input',()=>{try{localStorage.setItem('di_bio',bio.value);}catch{}});
    label.append(bio); profile.append(label);
  }
})();


