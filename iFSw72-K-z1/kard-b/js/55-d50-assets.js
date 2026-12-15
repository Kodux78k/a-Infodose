
/* Δ50 · cache de assets embutidos, separado do cofre de documentos. */
(() => {
  'use strict';
  const C=window.IFSWCore;
  let opening;
  const db=()=>opening||(opening=new Promise((ok,fail)=>{
    try{const r=indexedDB.open('IFSWDelta50Assets',1);
    r.onupgradeneeded=()=>{r.result.createObjectStore('assets',{keyPath:'id'});};
    r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);r.onblocked=()=>fail(Error('Banco bloqueado'));}catch(e){fail(e);}
  }));
  async function saveAll(records){const d=await db();return new Promise((ok,fail)=>{const t=d.transaction('assets','readwrite');for(const r of records)t.objectStore('assets').put(r);t.oncomplete=()=>ok(true);t.onabort=()=>fail(t.error);});}
  async function get(id){const d=await db();return new Promise((ok,fail)=>{const r=d.transaction('assets').objectStore('assets').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});}
  C.assets50={saveAll,get};
  C.assetsReady=(async()=>{
    try{
      const payloads=JSON.parse(document.getElementById('g39-payloads').textContent);
      const records=Object.entries(payloads).map(([id,text])=>({id:'universo/'+id,kind:'html',text}));
      records.push({id:'beauty/css',kind:'css',text:window.KOBBeauty.css});
      const sourceAssets=JSON.parse(document.getElementById('d50-source-assets').textContent);
      for(const [id,text] of Object.entries(sourceAssets))records.push({id,kind:'html',text});
      await saveAll(records);return true;
    }catch(e){console.warn('Δ50 assets:',e);return false;}
  })();
})();

