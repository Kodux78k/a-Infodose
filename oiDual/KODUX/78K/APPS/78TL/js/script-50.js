
// Liga KOBTextEvents aos motores de áudio quando eles existirem.
// Na Fase 1 só loga; na Fase 2 (Soneto) e Fase 3 (MPC) vira real.
(function(){
  'use strict';
  window.addEventListener('kob:arch', (e)=>{
    const a = e.detail && e.detail.arch;
    if(!a) return;
    // Soneto (Fase 2)
    if(window.KOBSonoro && typeof window.KOBSonoro.transition === 'function'){
      try{ window.KOBSonoro.transition(a); }catch(err){ console.warn('[tl2 bridge] soneto', err); }
    } else {
      console.debug('[tl2 bridge] arch', a, '— Soneto ainda não conectado');
    }
  });
  window.addEventListener('kob:sfx', (e)=>{
    const d = e.detail && e.detail.desc;
    if(window.KOBSonoro && typeof window.KOBSonoro.sfx === 'function'){
      try{ window.KOBSonoro.sfx(d); }catch(err){}
    } else {
      console.debug('[tl2 bridge] sfx', d, '— motor ainda não conectado');
    }
  });
  window.addEventListener('kob:track:request', (e)=>{
    if(window.KOBMPC && typeof window.KOBMPC.loadPreset === 'function'){
      try{ window.KOBMPC.loadPreset(e.detail); }catch(err){}
    } else {
      console.debug('[tl2 bridge] track', e.detail, '— MPC ainda não conectado');
    }
  });
})();
