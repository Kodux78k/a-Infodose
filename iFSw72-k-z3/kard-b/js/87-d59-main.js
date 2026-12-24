
/* Δ59 · copy active document/link in Top Actions, not window chrome. */
(() => {
  'use strict';
  const C=window.IFSWCore;
  const rail=document.querySelector('#main-header > .top-actions');
  if(!C||!rail)return;
  const button=document.createElement('button');button.type='button';button.id='d59-copy-global';button.className='header-dot-btn';
  button.title='Copiar documento ativo ou link';button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
  (document.getElementById('downloadGlobalBtn')||rail.lastElementChild).after(button);
  button.addEventListener('click',async()=>{
    const win=C.state.activeWindow;if(!win?.isConnected)return window.toast?.('Nenhuma sessão ativa.');
    const tab=C.getActiveTab(win);if(!tab)return;
    try{const ok=tab.docId||typeof tab.originalText==='string'?await C.nebula.copyOriginal(tab):await C.copyTabUrl(tab.url);window.toast?.(ok?'Copiado.':'Clipboard indisponível.');}catch{window.toast?.('Não foi possível copiar.');}
  });
})();

