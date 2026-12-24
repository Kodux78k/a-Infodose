

/* Δ7.2 · armazenamento IndexedDB: arquivos originais e snapshots de sessões */
(function(global){
'use strict';
const C=global.IFSWCore;
let opening;
function db(){
  if(!opening) opening=new Promise((resolve,reject)=>{
    try {
      const req=indexedDB.open('IFSWDelta7Vault',1);
      req.onupgradeneeded=()=>{const d=req.result; d.createObjectStore('documents',{keyPath:'id'});d.createObjectStore('sessions');};
      req.onsuccess=()=>{const d=req.result;d.onversionchange=()=>{d.close();opening=null;};resolve(d);};
      req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Banco bloqueado por outra aba'));
    } catch(e){reject(e);}
  }).catch(e=>{opening=null;throw e;});
  return opening;
}
async function op(store,mode,action){
  const d=await db();
  return new Promise((resolve,reject)=>{
    const tx=d.transaction(store,mode),req=action(tx.objectStore(store));
    tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error||req.error||new Error('Transação cancelada'));tx.onerror=()=>{};
  });
}
const api={
  async save(text,name){const id=global.crypto?.randomUUID?.()||'doc-'+Date.now()+'-'+Math.random().toString(36).slice(2);const doc={id,name,text,createdAt:Date.now()};await op('documents','readwrite',s=>s.put(doc));return doc;},
  async update(doc){await op('documents','readwrite',s=>s.put(doc));return doc;},
  get:id=>op('documents','readonly',s=>s.get(id)),
  list:()=>op('documents','readonly',s=>s.getAll()),
  remove:id=>op('documents','readwrite',s=>s.delete(id)),
  readLegacySessions:()=>op('sessions','readonly',s=>s.get('delta45'+C.legacyNamespace)),
  readSessions:()=>op('sessions','readonly',s=>s.get('delta45'+C.namespace)),
  readSessionsByNamespace:ns=>op('sessions','readonly',s=>s.get('delta45'+ns)),
  writeSessions:snapshot=>op('sessions','readwrite',s=>s.put(snapshot,'delta45'+C.namespace)),
  download(doc){const url=URL.createObjectURL(new Blob([doc.text],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download=doc.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
};
C.vault=global.IFSWDocs=api;
})(window);


