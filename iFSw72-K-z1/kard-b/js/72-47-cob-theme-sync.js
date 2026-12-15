

/* Δ7.8 · theme bus · canonical night/day/sunset · same-origin observers + cooperative peer protocol */
(()=>{'use strict';if(window.CobTheme)return;
const W=window,root=document.documentElement,peers=new Map(),trusted=new Set([location.origin,'https://www.infodose.com.br','https://infodose.com.br','https://kodux78k.github.io']);
const normalize=v=>({dark:'night',night:'night',light:'day',day:'day',sunset:'sunset'})[String(v||'').toLowerCase()]||null;
const colors={night:'#0b1020',day:'#d0e9ff',sunset:'#fb923c'};
function fromMeta(v){const c=String(v||'').toLowerCase().trim();if(['#000','#000000','#0b1020','#05070a','#111','#111111'].includes(c))return'night';if(['#fff','#ffffff','#f4f4f4','#d0e9ff','#f5f5f5'].includes(c))return'day';if(c==='#fb923c')return'sunset';return null;}
const snapshot=d=>[d.documentElement?.dataset.theme||'',d.body?.dataset.theme||'',d.body?.dataset.mode||'',d.querySelector('meta[name="theme-color"]')?.content||''];
let last=snapshot(document),applying=false,received=false;
function change(old,next){for(let i=0;i<next.length;i++)if(old[i]!==next[i]){const n=i===3?fromMeta(next[i]):normalize(next[i]);if(n)return n;}return null;}
function theme(){return normalize(W.DualTheme.get())||'night';}
function origin(f){try{return new URL(f.src||'about:blank',location.href).origin;}catch(_){return null;}}
function validParent(e){if(e.source!==parent||parent===W)return false;return trusted.has(e.origin)&&e.origin!=='null'||e.origin==='null'&&location.origin==='null';}
function sendUp(mode){if(parent===W)return;try{const po=parent.location.origin;if(po!=='null')parent.postMessage({type:'KOB_SET_THEME',theme:mode},po);return;}catch(_){}try{const po=new URL(document.referrer).origin;if(trusted.has(po)&&po!=='null')parent.postMessage({type:'KOB_SET_THEME',theme:mode},po);}catch(_){} }
function apply(mode,source){mode=normalize(mode);if(!mode)return false;if(mode!==theme()||root.dataset.theme!==mode||document.body.dataset.mode!==mode||document.getElementById('metaThemeColor')?.content!==colors[mode]){applying=true;try{W.DualTheme.set(mode);}finally{applying=false;last=snapshot(document);}}else last=snapshot(document);if(source!=='parent')sendUp(mode);broadcast(mode);return true;}
function observeFrame(f,d){let peer=peers.get(f);if(peer?.doc===d)return peer;peer?.observer?.disconnect();peer={doc:d,snap:snapshot(d),observer:null};const obs=new MutationObserver(()=>{if(!f.isConnected||f.contentDocument!==d)return;const now=snapshot(d),n=change(peer.snap,now);peer.snap=now;if(n&&n!==theme())apply(n,'child');});obs.observe(d.documentElement,{subtree:true,attributes:true,attributeFilter:['data-theme','data-mode','content'],childList:true});peer.observer=obs;peers.set(f,peer);return peer;}
function syncFrame(f,mode=theme()){mode=normalize(mode)||theme();if(!f?.isConnected||f.id==='appFrame')return;try{const d=f.contentDocument;if(d?.documentElement&&d.body){const peer=observeFrame(f,d),before=snapshot(d);if(f.contentWindow.DualTheme?.set&&f.contentWindow.DualTheme.get?.()!==mode){f.contentWindow.DualTheme.set(mode);}else{const mapped=(v)=>['light','dark'].includes(v)?(mode==='day'?'light':'dark'):mode;if(before[0])d.documentElement.dataset.theme=mapped(before[0]);else if(d.documentElement.hasAttribute('data-ifsw-beauty'))d.documentElement.dataset.theme=mode;if(before[1])d.body.dataset.theme=mapped(before[1]);if(before[2])d.body.dataset.mode=mapped(before[2]);const meta=d.querySelector('meta[name="theme-color"]');if(meta&&before[3]&&fromMeta(before[3]))meta.content=colors[mode];}peer.snap=snapshot(d);return;}}catch(_){}
const o=origin(f);if(o&&o!=='null'&&trusted.has(o))try{f.contentWindow.postMessage({type:'KOB_THEME_CHANGE',theme:mode,mode},o);}catch(_){}W.IFSWCore?.frameBridge?.theme?.(f,mode);}
function broadcast(mode=theme()){document.querySelectorAll('iframe:not(#appFrame)').forEach(f=>syncFrame(f,mode));}
const rootObs=new MutationObserver(()=>{const now=snapshot(document),n=change(last,now);last=now;if(n&&!applying)apply(n,'root');});rootObs.observe(root,{subtree:true,attributes:true,attributeFilter:['data-theme','data-mode','content'],childList:true});
W.addEventListener('dual:theme-change',e=>{last=snapshot(document);if(!applying){sendUp(e.detail.theme);broadcast(e.detail.theme);}});
W.addEventListener('message',e=>{const m=e.data;if(!m||!normalize(m.theme))return;if(m.type==='KOB_THEME_CHANGE'&&validParent(e)){received=true;apply(m.theme,'parent');return;}if(m.type==='KOB_SET_THEME'){const f=[...document.querySelectorAll('iframe:not(#appFrame)')].find(x=>x.contentWindow===e.source);if(!f)return;let same=false;try{same=!!f.contentDocument&&e.origin===location.origin;}catch(_){}if(same||(e.origin!=='null'&&trusted.has(e.origin)&&origin(f)===e.origin)){if(normalize(m.theme)!==theme())apply(m.theme,'child');}}});
document.addEventListener('load',e=>{if(e.target?.matches?.('iframe:not(#appFrame)'))syncFrame(e.target);},true);new MutationObserver(()=>{for(const [f,p] of peers)if(!f.isConnected){p.observer?.disconnect();peers.delete(f);}}).observe(root,{childList:true,subtree:true});W.addEventListener('ifsw:ready',()=>broadcast());W.CobTheme={version:'7.9',set:m=>apply(m,'local'),get:theme,syncFrame,broadcast,normalize};broadcast();
})();


