(() => {
  const bar = document.querySelector('#symbolBar');
  const grip = document.querySelector('#sbGrip');
  const key = 'kodux:symbolbar:edge';
  function dock(edge) {
    bar.dataset.edge = edge;
    bar.classList.toggle('snap-top', edge === 'top');
    bar.classList.toggle('snap-bottom', edge === 'bottom');
    try { localStorage.setItem(key, edge); } catch {}
  }
  window.KOBSnap = {snapTop: () => dock('top'), snapBottom: () => dock('bottom'), reset: () => dock('top'), get state(){return 'snap-'+bar.dataset.edge;}};
  let edge = 'top';
  try { edge = localStorage.getItem(key) || edge; } catch {}
  dock(edge === 'bottom' ? edge : 'top');
  grip.addEventListener('pointerdown', e => grip.setPointerCapture(e.pointerId));
  grip.addEventListener('pointerup', e => {
    if (grip.hasPointerCapture(e.pointerId)) dock(e.clientY < innerHeight/2 ? 'top' : 'bottom');
  });
})();
