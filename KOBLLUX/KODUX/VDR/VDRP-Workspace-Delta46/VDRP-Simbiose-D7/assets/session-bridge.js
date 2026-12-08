/* Δ37 · child bridge: density, scroll and trial PDF controls. */
(()=>{'use strict';if(window.__KBLX37Child)return;window.__KBLX37Child=true;
const embedded=parent!==window, trial=embedded&&new URLSearchParams(location.search).get('kblxTrial')==='1';
const token = new URLSearchParams(location.search).get('kblxSession');
const origin=location.origin, target=origin==='null'?'*':origin;
const send=(type,extra={})=>{if(embedded)parent.postMessage({kblx37:true,type,token,...extra},target)};
const globalBtn=()=>document.getElementById('globalViewBtn');
function density(mode){const b=globalBtn();if(b){if(b.dataset.viewState!==mode)b.click();}else{document.documentElement.dataset.kblxDensity=mode;}}
function state(){send('density',{mode:globalBtn()?.dataset.viewState||document.documentElement.dataset.kblxDensity||'immersive'})}
if(trial){
 document.documentElement.dataset.kblxTrial='1';
 const selector='#stageDownloadPdf,#quickPdfBtn,#pdfBtn,[data-action="pdf"],a[download$=".pdf" i]';
 function lock(){document.querySelectorAll(selector).forEach(b=>{if(b.tagName==='BUTTON')b.disabled=true;b.setAttribute('aria-disabled','true');b.title='PDF disponível com acesso completo';});}
 lock();new MutationObserver(lock).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{if(e.target.closest?.(selector)){e.preventDefault();e.stopImmediatePropagation();}},true);
 try{window.print=()=>send('notice',{text:'PDF disponível com acesso completo.'});}catch{}
}
if(!embedded)return;
window.addEventListener('message',e=>{if(e.source!==parent||(origin!=='null'&&e.origin!==origin)||!e.data?.kblx37)return;if(e.data.type==='density'&&['compact','immersive'].includes(e.data.mode)){density(e.data.mode);state();}});
let last=window.scrollY;window.addEventListener('scroll',()=>{let y=Math.max(0,window.scrollY);if(y===0||Math.abs(y-last)>=8){send('scroll',{y,delta:y-last});last=y;}},{passive:true});
if(globalBtn())new MutationObserver(state).observe(globalBtn(),{attributes:true,attributeFilter:['data-view-state']});
// Registra somente interações reais, sem gerar crédito por aba ociosa.
let lastActivity = 0;
function reportActivity(event) {
  if (trial || document.hidden || !event.isTrusted) return;
  const now = Date.now();
  if (now - lastActivity < 200) return;
  lastActivity = now;
  send('activity');
}
for (const type of ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'touchstart', 'touchmove', 'scroll']) {
  window.addEventListener(type, reportActivity, { capture: true, passive: true });
}
send('ready');state();
})();
