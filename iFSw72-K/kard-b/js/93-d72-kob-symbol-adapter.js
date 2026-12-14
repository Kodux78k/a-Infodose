
/* Long press from KOB v0: tap toggles viewport, hold edits the native Δ71 shortcuts. */
(() => {
  const viewport = document.getElementById('toggleViewportBtn');
  const edit = document.getElementById('kobAddSymbol');
  if (!viewport || !edit) return;
  let timer = 0, origin = null, suppress = false;
  const clear = () => { clearTimeout(timer); timer = 0; origin = null; };
  viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    clear(); suppress = false; origin = [e.clientX,e.clientY];
    timer = setTimeout(() => { suppress = true; clear(); edit.click(); }, 550);
  });
  viewport.addEventListener('pointermove', e => {
    if (origin && Math.hypot(e.clientX-origin[0],e.clientY-origin[1]) > 9) clear();
  });
  for (const type of ['pointerup','pointercancel','pointerleave']) viewport.addEventListener(type,clear);
  viewport.addEventListener('click', e => {
    if (suppress) { suppress = false; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  viewport.addEventListener('contextmenu', e => e.preventDefault());
})();
