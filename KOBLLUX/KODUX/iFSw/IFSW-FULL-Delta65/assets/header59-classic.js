/* Δ50 · Header nativo. Somente a alça altera a densidade. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const records = new WeakMap();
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
  function extraControls(win){
    const hdr=win.querySelector('.win-hdr'),controls=hdr?.querySelector('.win-controls');
    const status=hdr?.querySelector('.state-badge');if(!controls||!status)return;
    if(status.parentElement!==controls)controls.append(status);
    if(controls.querySelector('.d59-extra'))return;
    const rail=document.createElement('div');rail.className='d59-extra';rail.setAttribute('data-tts-ignore','');
    controls.insertBefore(rail,status);
    const native=controls.querySelector('.theme-dot');
    if(native)rail.append(native);
    else {const btn=document.createElement('button');btn.type='button';btn.title='Alternar tema';btn.setAttribute('aria-label',btn.title);btn.textContent='☼';btn.addEventListener('click',e=>{e.stopPropagation();window.DualTheme?.toggle();});rail.append(btn);}
    const paste=document.createElement('button');paste.type='button';paste.title='Colar rápido';paste.setAttribute('aria-label',paste.title);paste.dataset.action='paste';paste.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6m-6 4h6"/></svg>';
    paste.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();C.nebula?.pasteFromClipboard(win);});rail.append(paste);
  }
  function attach(win) {
    const hdr = win.querySelector('.win-hdr');
    if (!hdr) return;
    extraControls(win);
    if (records.has(win)) {
      const record = records.get(win);
      const max = win.classList.contains('maximized');
      if (record.max !== max) { record.max = max; setStage(win, max ? 1 : 0); }
      if (win.classList.contains('collapsed') && stage(win) === 2) setStage(win,1);
      measure(win);
      return;
    }
    hdr.querySelectorAll('.d49-tab-details,.d45-pills').forEach(n => n.remove());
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
    setStage(win,win.classList.contains('collapsed') ? 1 : stage(win),false);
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
  window.Delta50Header = {setStage,stage};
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
