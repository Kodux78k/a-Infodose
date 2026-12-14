
/* Sessões por URL: somente origem igual ou apps Infodose que aceitam o protocolo. */
(()=>{
 const peers=new Map();
 const allowed=new Set([location.origin,'https://www.infodose.com.br','https://infodose.com.br','https://kodux78k.github.io']);
 const kinds=['tts','sfx'];
 const bool=v=>v==='on'||v==='true'?true:v==='off'||v==='false'?false:null;
 const api=(w,k)=>k==='tts'?w.DualTTS:w.DualSFX;
 const selector='iframe.win-frame';
 function bind(frame,doc){
  if(peers.get(frame)?.doc===doc)return;
  peers.get(frame)?.observer.disconnect();
  const observer=new MutationObserver(records=>{
   if(!frame.isConnected||frame.contentDocument!==doc)return;
   for(const k of kinds){
    const dot=doc.querySelector(k==='tts'?'#tts-dot,.card-tts-dot':'#sfx-dot,.card-sfx-dot');
    const r=records.slice().reverse().find(m=>m.attributeName==='data-'+k&&[doc.documentElement,doc.body].includes(m.target)||
      m.target===dot&&['aria-pressed','data-'+k+'-active'].includes(m.attributeName));
    if(!r)continue;
    const value=bool(r.target.getAttribute(r.attributeName));
    const control=api(window,k);
    if(value!==null&&control?.get()!==value)control?.set(value);
   }
  });
  observer.observe(doc.documentElement,{subtree:true,attributes:true,attributeFilter:['data-tts','data-sfx','data-tts-active','data-sfx-active','aria-pressed']});
  peers.set(frame,{doc,observer});
 }
 function sync(frame){
  if(!frame.isConnected||window.IFSWCore?.frameBridge.source(frame)!=null)return;
  try{
   const w=frame.contentWindow, doc=frame.contentDocument;
   if(doc?.body){
    bind(frame,doc);
    for(const k of kinds){
     const parent=api(window,k),child=api(w,k);
     if(!parent)continue;
     const on=parent.get();
     if(child?.set&&child.get?.()!==on)child.set(on);
     const root=doc.documentElement;
     if(root.hasAttribute('data-'+k))root.dataset[k]=on?'on':'off';
     if(doc.body.hasAttribute('data-'+k))doc.body.dataset[k]=on?'on':'off';
     const dot=doc.querySelector(k==='tts'?'#tts-dot,.card-tts-dot':'#sfx-dot,.card-sfx-dot');
     if(dot){dot.dataset[k+'Active']=String(on);dot.setAttribute('aria-pressed',String(on));}
    }
    peers.get(frame)?.observer.takeRecords();
    return;
   }
  }catch(_){}
  try{
   const origin=new URL(frame.src,location.href).origin;
   if(!allowed.has(origin)||origin==='null')return;
   for(const k of kinds)frame.contentWindow?.postMessage({type:'KOB_'+k.toUpperCase()+'_STATE',enabled:api(window,k)?.get()},origin);
  }catch(_){}
 }
 for(const k of kinds)addEventListener('dual:'+k+'-change',()=>document.querySelectorAll(selector).forEach(sync));
 document.addEventListener('load',e=>{if(e.target.matches?.(selector))sync(e.target);},true);
 new MutationObserver(()=>{for(const [frame,{observer}] of peers)if(!frame.isConnected){observer.disconnect();peers.delete(frame);}}).observe(document.documentElement,{subtree:true,childList:true});
 document.querySelectorAll(selector).forEach(sync);
})();
