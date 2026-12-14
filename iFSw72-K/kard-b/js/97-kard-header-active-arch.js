
(() => {
  const capsule = document.querySelector('#main-header #d50-avatar.d71-brand-pill');
  if (!capsule) return;
  function syncHeaderArch() {
    const raw = window.KOBArchRuntime?.currentArch?.() || document.body.dataset.arch || 'KOBLLUX';
    const name = String(raw).trim().toUpperCase();
    if (!name) return;
    // A cor do usuário vem da DI; a cor de voz vem da paleta original do arquétipo.
    const root=document.documentElement;
    const voice=window.KOBArchRuntime?.config?.()?.theme?.primary;
    const hue=Number(window.DI?.state?.h1);
    const own=Number.isFinite(hue)?'hsl('+hue+' 90% 60%)':'#71b6ff';
    root.style.setProperty('--d71-user-tint',own);
    root.style.setProperty('--d71-arch-tint',typeof voice==='string'&&CSS.supports('color',voice)?voice:'#81d8d0');
    capsule.dataset.archName = name;
    const badge = document.getElementById('d71-active-arch');
    if(badge && badge.textContent!==name){badge.textContent=name;badge.title='Arquétipo ativo: '+name;}
  }
  new MutationObserver(syncHeaderArch).observe(document.body,{attributes:true,attributeFilter:['data-arch']});
  window.addEventListener('kob:arch',syncHeaderArch);
  new MutationObserver(syncHeaderArch).observe(document.documentElement,{attributes:true,attributeFilter:['data-di-name']});
  syncHeaderArch();
})();
