/* Δ7 Media Sync — canonical IFSW state, cooperative local Mônada only. */
(function(){
  'use strict';
  if(window.KOBMediaSync || location.origin === 'null') return;
  const expected = new URL('apps/universo/', document.baseURI);
  if(expected.origin !== location.origin) return;
  const files=new Set(['monada.html','nanai.html','ctdi.html'].map(n=>new URL(n,expected).pathname));
  let speechOwner=null;
  const kinds = ['tts','sfx'];
  const api = kind => kind === 'tts' ? window.DualTTS : window.DualSFX;
  const read = () => ({tts:api('tts')?.get(),sfx:api('sfx')?.get()});
  function peer(f){
    try {
      if(!f.isConnected || f.hasAttribute('srcdoc') || f.contentWindow.location.origin !== expected.origin) return null;
      const u = new URL(f.contentWindow.location.href);
      return files.has(u.pathname) ? f.contentWindow : null;
    } catch (_) { return null; }
  }
  function find(w){return Array.from(document.querySelectorAll('iframe.win-frame')).find(f => peer(f) === w);}
  function sync(f){
    const w=peer(f); if(!w)return;
    try {w.KOBMediaPeer?.apply(read());} catch (_) {}
  }
  function syncAll(){document.querySelectorAll('iframe.win-frame').forEach(sync);}
  window.KOBMediaSync = Object.freeze({
    // Transfer speech only on an explicit new speech job, not on boot/refresh/state sync.
    claimSpeech(w){
      if(w!==window&&!find(w))return false;
      if(!api('tts')?.get())return false;
      if(speechOwner===w)return true;
      const previous=speechOwner;speechOwner=w;
      try {
        if(previous===window)window.KOBLLUX?.stopSpeech?.();
        else if(previous&&find(previous))previous.KOBMediaPeer?.stopOwned?.();
      }catch(_){}
      return true;
    },
    releaseSpeech(w){if(speechOwner===w)speechOwner=null;},
    speechOwner(){return speechOwner===window?'host':speechOwner&&find(speechOwner)?'peer':'none';},
    initial(w){return find(w) ? read() : null;},
    ready(w){const f=find(w); if(f)sync(f); return !!f;},
    request(w,kind,enabled){
      if(!find(w) || !kinds.includes(kind) || typeof enabled !== 'boolean') return false;
      const a=api(kind); if(!a)return false;
      if(a.get()!==enabled)a.set(enabled,{silent:true}); else syncAll();
      return true;
    },
    snapshot:read
  });
  for(const k of kinds)window.addEventListener('dual:'+k+'-change',syncAll);
  document.addEventListener('load',e=>{if(e.target.matches?.('iframe.win-frame'))sync(e.target);},true);
  syncAll();
})();
