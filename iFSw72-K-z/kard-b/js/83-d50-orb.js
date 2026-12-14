
/* Δ50 · Orb ARX · função original Kard + marca original ARX. */
(() => {
'use strict';
function escapeHtml(v) {
  if (v == null) return '';
  return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
function makeOrbAvatar(name = 'DUAL', size = 64) {
  const safe = String(name || 'DUAL').trim() || 'DUAL';
  const seed = [...safe].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const h1 = seed % 360;
  const h2 = (seed * 37) % 360;
  const uid = Math.random().toString(36).slice(2, 7);
  const base = `orb_${seed.toString(36)}_${uid}`;
  return `<div class="dual-orb-wrap" style="--orb-size:${size}px;--orb-primary:hsl(${h1},100%,62%);--orb-secondary:hsl(${h2},92%,48%);" aria-label="${escapeHtml(safe)}" role="img">
    <svg class="dual-orb-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="${base}_c" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="hsl(${h1},100%,66%)" stop-opacity="1"/>
          <stop offset="55%" stop-color="hsl(${h2},92%,46%)" stop-opacity=".9"/>
          <stop offset="100%" stop-color="hsl(${h2},100%,12%)" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${base}_r" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="hsl(${h1},100%,76%)"/>
          <stop offset="100%" stop-color="hsl(${h2},100%,58%)"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="#05070c"/>
      <circle cx="50" cy="50" r="40" fill="url(#${base}_c)" opacity=".28"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="url(#${base}_r)" stroke-width="1"/>
      <circle cx="50" cy="50" r="46" fill="none" stroke="url(#${base}_r)" stroke-width="2.5" stroke-dasharray="70 20 10 30" stroke-linecap="round" opacity=".86"/>
      <circle cx="50" cy="50" r="8" fill="#ffffff" opacity=".22"/>
      <circle cx="50" cy="50" r="3" fill="#ffffff" opacity=".85"/>
    </svg>
    <div class="dual-orb-shell"><div class="dual-orb-halo"></div><div class="dual-orb-core"></div></div>
  </div>`;
}

const mark = "<svg class=\"d50-arx-mark\" viewbox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\">\n<circle cx=\"100\" cy=\"100\" fill=\"none\" r=\"90\" stroke=\"currentColor\" stroke-opacity=\"0.6\" stroke-width=\"2\"></circle>\n<line opacity=\"0.2\" stroke=\"currentColor\" stroke-width=\"3\" x1=\"100\" x2=\"100\" y1=\"10\" y2=\"190\"></line>\n<path d=\"M100 10 A90 90 0 0 0 100 190\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\"></path>\n</svg>";
const root=document.documentElement;
const user=()=>{try{return localStorage.getItem('di_userName')?.trim()||'dual';}catch{return 'dual';}};
function paint(node,size){
  if(!node)return;
  const name=user();
  if(node.dataset.orbUser===name)return;
  try{node.innerHTML=makeOrbAvatar(name,size)+mark;node.dataset.orbUser=name;}catch{}
}
function refresh(){
  paint(document.getElementById('d50-splash-orb'),96);
  // A marca do header é uma pílula estática; o Orb vivo fica na Symbol Bar.
  const label=document.querySelector('#d47-splash strong');if(label)label.textContent=user();
}
window.Delta50Orb={render:makeOrbAvatar,refresh};
refresh();
for(const event of ['storage','di:interface:update','kob:profile-layers','ifsw:ready'])window.addEventListener(event,refresh);
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-di-name','data-di-user']});
// Some original profile actions only write localStorage; refresh when returning to the app.
window.addEventListener('focus',refresh);
})();

