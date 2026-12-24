

/* 041 · loader ⇄ tema ⇄ voz ⇄ música */
(()=>{if(window.KOB_ARCH_BRIDGE)return;let busy=false;
function apply(a){if(!a?.id||busy)return;busy=true;try{const id=a.id.toUpperCase();document.body.dataset.arch=id;document.body.dataset.voiceArch=a.id.toLowerCase();window.KOBArchRuntime?.apply(a);window.KOB_ARCHSWITCH?.(id);window.KOBArch?.setVoice?.(id);window.dispatchEvent(new CustomEvent('kob:arch',{detail:{arch:id}}));}finally{busy=false;}}
window.addEventListener('KXAT_ARCH_CHANGED',e=>apply(e.detail));window.addEventListener('KXAT_ARCH_LOADED',e=>apply(window.KOBLLUX_ARCH_LOADER?.getActive?.()||e.detail?.archetypes?.[0]));window.KOB_ARCH_BRIDGE={apply,version:'87-Delta74',reloadHook(){return !!window.KOBLLUX},get arch(){return document.body.dataset.arch},get loaderActive(){return !!window.KOBLLUX_ARCH_LOADER?.getArchetypes?.()?.length}};})();


