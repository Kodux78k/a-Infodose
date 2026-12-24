
(() => {
  const splash = document.getElementById('d47-splash');
  if (!splash) return;
  const remove = () => splash.remove();
  // Fail-open: no dependency on the core, gallery, fonts or network.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(remove, reduced ? 250 : 4200);
  splash.addEventListener('animationend', e => {
    if (e.target === splash && e.animationName === 'd49-splash-exit') remove();
  });
  try { splash.querySelector('strong').textContent = localStorage.getItem('di_userName')?.trim() || 'dual'; } catch {}
})();

