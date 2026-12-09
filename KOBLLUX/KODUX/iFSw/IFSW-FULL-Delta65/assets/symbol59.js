/* Δ59 · Symbol Bar idle and optional session-tab mode. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const bar = document.getElementById('symbolBar');
  const presets = document.getElementById('symbol-buttons-container');
  if (!C || !bar || !presets) return;
  let bgTimer, dimTimer;
  function wake() {
    bar.classList.remove('d59-idle-bg','d59-idle');
    clearTimeout(bgTimer); clearTimeout(dimTimer);
    bgTimer = setTimeout(() => { if (!bar.querySelector(':focus-visible')) bar.classList.add('d59-idle-bg'); }, 3600);
    dimTimer = setTimeout(() => { if (!bar.querySelector(':focus-visible')) bar.classList.add('d59-idle'); }, 7800);
  }
  for (const event of ['pointerdown','pointerenter','focusin','focusout','touchstart','wheel']) bar.addEventListener(event,wake,{passive:true});
  wake();
  if (document.documentElement.dataset.d59Variant !== 'symbol') return;
  const toggle = document.createElement('button');
  toggle.type='button'; toggle.className='symbol-button d59-mode';
  toggle.title='Alternar presets / abas da sessão';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 9v11"/></svg>';
  const rail=document.createElement('div'); rail.id='d59-symbol-tabs'; rail.setAttribute('aria-label','Abas da sessão ativa');
  (document.getElementById('toggleBtn') || presets).after(toggle); presets.after(rail);
  let mode='presets', signature='';
  const key='ifsw:d59:symbol-mode:'+C.namespace;
  try { mode=localStorage.getItem(key)==='tabs'?'tabs':'presets'; } catch {}
  function paint() {
    if(bar.dataset.d59Mode!==mode)bar.dataset.d59Mode=mode;
    if(document.documentElement.dataset.d59SymbolView!==mode)document.documentElement.dataset.d59SymbolView=mode;
    if(rail.hidden!==(mode!=='tabs'))rail.hidden=mode!=='tabs';
    if(toggle.getAttribute('aria-pressed')!==String(mode==='tabs'))toggle.setAttribute('aria-pressed',String(mode==='tabs'));
    if (mode!=='tabs') return;
    const win=C.state.activeWindow;
    const data=win?.isConnected?C.getTabData(win):{tabs:[],activeId:null};
    const voice=window.KOBLLUX;
    const spoken=voice?.readingSessionId?.()===win?.id?voice.readingTabId?.():null;
    const next=JSON.stringify([win?.id,data.activeId,spoken,data.tabs.map(t=>[t.id,t.title])]);
    if(next===signature)return; signature=next;
    rail.replaceChildren();
    for(const tab of data.tabs){
      const btn=document.createElement('button');btn.type='button';btn.title=tab.title||'Aba';
      btn.setAttribute('aria-current',String(tab.id===data.activeId));btn.dataset.speaking=String(tab.id===spoken);
      const label=document.createElement('span');label.textContent=tab.title||'Aba';btn.append(label);
      btn.addEventListener('click',()=>{if(win.isConnected&&C.getTabData(win).activeId!==tab.id)C.setActiveTab(win,tab.id);});
      rail.append(btn);
    }
  }
  toggle.addEventListener('click',()=>{mode=mode==='presets'?'tabs':'presets';signature='';try{localStorage.setItem(key,mode);}catch{}paint();wake();});
  for(const event of ['ifsw:ready','ifsw:tabs-change','session:restored','session:state-change']) window.addEventListener(event,paint);
  C.stackWrap.addEventListener('pointerdown',()=>requestAnimationFrame(paint),true);
  setInterval(()=>{if(!document.hidden)paint();},400);
  paint();
})();
