
/* Δ58 — manual clipboard fallback and Top Actions import shortcut. */
(() => {
  'use strict';
  const rail = document.querySelector('#main-header > .top-actions');
  const importBtn = document.getElementById('d58-import');
  if (!rail || !importBtn) return;
  importBtn.addEventListener('click', () => {
    document.getElementById('fileTabButton')?.click();
  });
  rail.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.shiftKey) return;
    if (rail.scrollWidth <= rail.clientWidth) return;
    event.preventDefault();
    rail.scrollLeft += event.deltaY;
  }, { passive:false });
})();
