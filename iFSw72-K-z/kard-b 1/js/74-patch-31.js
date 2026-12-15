

(function installBeautyLive(){
'use strict';if(window.KOBLiveBlocks)return;
const CSS="/* Beauty Live Blocks \u00b7 KxT-inspired, scoped */\n.kob-live{margin:12px 0;border:1px solid #81d8d044;border-radius:12px;overflow:hidden;min-width:0;background:#101827;color:#eafcff}.kob-live-bar{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:8px}.kob-live-bar button{flex:none;min-height:44px;border:1px solid #ffffff22;border-radius:8px;background:#ffffff0b;color:inherit;padding:6px 10px;cursor:pointer}.kob-live-bar button[aria-pressed=true]{color:#81d8d0;border-color:#81d8d0}.kob-live pre{margin:0!important;padding:12px!important;overflow:auto;white-space:pre}.kob-live code,.kob-live textarea{font:13px/1.5 'JetBrains Mono',monospace;white-space:pre}.kob-live textarea{box-sizing:border-box;width:100%;min-height:180px;background:#080e19;color:inherit;border:0;padding:12px}.kob-live iframe{width:100%;height:360px;border:0;background:white}.kob-live [hidden]{display:none!important}.kob-live[data-lang=ascii] pre{color:#81d8d0}.kob-live-status{font:11px monospace;padding:4px 8px}.kob-live-particles{position:relative;min-height:100px;overflow:hidden}.kob-live-particles canvas{position:absolute;inset:0;pointer-events:none}";
function enhance(root=document){
 if(!document.querySelector('style[data-kob-live]')){const s=document.createElement('style');s.dataset.kobLive='';s.textContent=CSS;document.head.append(s);}
 for(const pre of root.querySelectorAll('pre')){
 if(pre.closest('.kob-live,.no-beauty'))continue;
 const code=pre.querySelector('code');if(!code&&!pre.closest('.ascii-card'))continue;
 let source=(code||pre).textContent;let lang=(code?.className.match(/(?:language|lang)-([\w-]+)/)||[])[1]||'text';
 if(pre.closest('.ascii-card')&&lang==='text')lang='ascii';
 const live=document.createElement('section');live.className='kob-live';live.dataset.lang=lang;
 const bar=document.createElement('div');bar.className='kob-live-bar';bar.setAttribute('data-tts-ignore','');live.append(bar);
 const status=document.createElement('div');status.className='kob-live-status';status.textContent=lang.toUpperCase();status.setAttribute('data-tts-ignore','');
 const editor=document.createElement('textarea');editor.value=source;editor.setAttribute('aria-label','Editar código');editor.hidden=true;
 const frame=document.createElement('iframe');frame.title='Preview isolado';frame.setAttribute('sandbox','allow-scripts');frame.hidden=true;
 pre.querySelectorAll('.copy-hint,.copy-code-btn,.view-code-btn').forEach(x=>x.remove());if(!code)source=pre.textContent;editor.value=source;
 pre.before(live);live.append(pre,editor,frame,status);
 const buttons={};function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();fn();});bar.append(b);buttons[label]=b;}
 function save(){source=editor.value;(code||pre).textContent=source;}
 function mode(m){save();pre.hidden=m!=='Código';editor.hidden=m!=='Editar';frame.hidden=m!=='Visualizar';if(m!=='Visualizar')frame.removeAttribute('srcdoc');else frame.srcdoc=source;for(const x of ['Código','Editar','Visualizar'])buttons[x]?.setAttribute('aria-pressed',String(x===m));}
 button('Código',()=>mode('Código'));button('Editar',()=>mode('Editar'));
 if(/^(html?|svg)$/.test(lang)||/^\s*<(?:!doctype html|html|svg)\b/i.test(source))button('Visualizar',()=>mode('Visualizar'));
 button('Copiar',async()=>{save();try{await navigator.clipboard.writeText(source);status.textContent='Copiado';}catch{mode('Editar');editor.select();status.textContent='Selecione e copie manualmente';}});
 button('Baixar',()=>{save();const u=URL.createObjectURL(new Blob([source],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='beauty-block.'+({html:'html',htm:'html',javascript:'js',svg:'svg',css:'css',json:'json'}[lang]||'txt');a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});mode('Código');
 }
}
function start(){enhance();let queued=false;new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;enhance();});}}).observe(document.body,{childList:true,subtree:true});}
window.KOBLiveBlocks={enhance,version:'5.0',particles(id){if(window.particlesJS&&document.getElementById(id)&&!document.getElementById(id).querySelector('canvas'))window.particlesJS(id,{particles:{number:{value:30},color:{value:'#81d8d0'},opacity:{value:.3},size:{value:2},line_linked:{enable:true,distance:120,opacity:.15}},interactivity:{events:{onhover:{enable:false},onclick:{enable:false}}}});}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

