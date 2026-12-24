/* Δ7 · entry point Mônada. Usa o Universo existente; não recria o motor.
   Abre uma única aba canônica, sem apagar sessões restauradas. */
(() => {
  'use strict';
  let opened = false;
  function openMonada() {
    const C=window.IFSWCore, U=window.Delta41Universe;
    if(opened||!C?.state?.booted||!U?.catalog||!U.open)return;
    if(C.state.d69Restored||C.state.restoreUncertain){opened=true;return;}
    const app=U.catalog.find(a=>a.url==='apps/universo/monada.html');
    if(!app)return;
    const url=new URL(app.url,document.baseURI).href;
    const windows=[...C.stackWrap.querySelectorAll(C.SESSION_SEL)];
    const existing=windows.find(w=>C.getTabData(w).tabs.some(t=>t.url===url));
    const win=existing||C.getWin(C.createSessionWindow({src:'about:blank',title:app.title}));
    if(!win)return;
    opened=true;
    U.open(win,app);
  }
  window.addEventListener('ifsw:ready',openMonada,{once:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',openMonada,{once:true});
  queueMicrotask(openMonada);
})();
