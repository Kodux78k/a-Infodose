/* kob.bridge.js · KOBLLUX v13 · ∆° */
(function(){
'use strict';
if (window.KOBLLUX?.bridge) return;
if (!window.KOBLLUX?.core){ console.warn('[kob.bridge] core ausente'); return; }

const K = window.KOBLLUX;
const NS='KOBLLUX_BRIDGE';

const getFrame = () =>
  document.getElementById('motorFrame') ||
  document.getElementById('content-frame') ||
  document.getElementById('frame') ||
  document.querySelector('iframe');

K.send = function(type,payload={}){
  const frame=getFrame();
  if(!frame?.contentWindow) return false;
  frame.contentWindow.postMessage({ns:NS,type,payload,ts:Date.now()},'*');
  return true;
};

window.addEventListener('message',e=>{
  const msg=e.data;
  if(!msg||msg.ns!==NS||!msg.type) return;
  switch(msg.type){
    case 'READY': console.log('⚡ Motor pronto',msg.payload); break;
    case 'PONG':  K.state.child=msg.payload; break;
    case 'STATE': K.state.bridge=msg.payload; break;
    case 'ARCHETYPE_CHANGE':
      K.updateArchetype?.(msg.payload.idx);
      break;
    case 'SPEAK':
      K.speakText?.(msg.payload.text||'');
      break;
    case 'LOG':
      console.log('[COB]',msg.payload);
      break;
  }
});

window.addEventListener('KOBLLUX_VOICES_READY',()=>{
  K.send('VOICES_READY',{total:Object.keys(window.KOBLLUX_VOICES||{}).length});
});

// ─── HOOKS (usa getArchetypes, não ARCHETYPES global) ───
if(K.updateArchetype && !K.updateArchetype.__bridgeHooked){
  const old=K.updateArchetype;
  const hooked = function(idx){
    old.call(this,idx);
    const arche=(K.getArchetypes?.()||[])[idx];
    K.send('ARCHETYPE_CHANGE',{idx,id:arche?.id,name:arche?.name,voice:arche?.voice});
  };
  hooked.__bridgeHooked=true;
  K.updateArchetype=hooked;
}

if(K.speakText && !K.speakText.__bridgeHooked){
  const old=K.speakText;
  const hooked = function(){
    K.send('SPEAK',{text:arguments[0]});
    return old.apply(this,arguments);
  };
  hooked.__bridgeHooked=true;
  K.speakText=hooked;
}

setInterval(()=>K.send('PING',{time:Date.now()}),5000);

window.addEventListener('DOMContentLoaded',()=>{
  K.send('READY',{title:document.title,archs:(K.getArchetypes?.()||[]).length});
});

window.KOBLLUX = Object.assign(window.KOBLLUX,{bridge:true});
console.log('[kob.bridge] ✓');
})();