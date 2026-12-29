/* Sarau / Fofoteca: optional verified public textual source. No network on init. */
(()=>{'use strict';
if(window.SarauCatalogLocal)return;
const BASE='https://raw.githubusercontent.com/Kodux78k/a-Infodose/main/fofoteca/';
const KEY='publicSarauMetaD7',LIMIT=64*1024;
const files=Object.freeze({
 'index.json':{sha:'3bad87619053f2a9ad2d8f08e31edd0d1e2fe68f',size:1204},
 'textos/livro-de-eli-e-a-arca.md':{sha:'ced57287c3f9ab375cb689875326d9bf27e3d773',size:426},
 'textos/fractal-kom-blluex.txt':{sha:'123a654258af5d7be9a03e81881dba0c1aa43f19',size:454},
 'textos/epilogo-episodio-1.md':{sha:'bf8724bfa4cfdb4fc7ed5229f4aff59fe24223e3',size:262},
 'textos/desfoca-nanai.md':{sha:'cf1128a4d12b7df8063012c75d87a6376604f167',size:225}
});
let docs=[],pending=null,ticket=0,controller=null;
let state={phase:'off',url:BASE+'index.json',count:0,checkedAt:null,errors:[]};
try{const prior=JSON.parse(localStorage.getItem(KEY)||'null');if(prior?.checkedAt&&typeof prior.checkedAt==='string')state.lastChecked=prior.checkedAt}catch{}
function emit(){try{window.dispatchEvent(new CustomEvent('sarau:source',{detail:status()}))}catch{}}
function status(){return {...state,errors:[...state.errors]}}
function documents(){return docs.map(d=>({...d}))}
function meta(){try{localStorage.setItem(KEY,JSON.stringify({checkedAt:state.checkedAt,source:state.url,count:state.count,state:state.phase}))}catch{}}
function clear(){ticket++;controller?.abort();docs=[];state={...state,phase:'off',count:0,errors:[]};emit();return status()}
async function fetchVerified(path,signal){
 const file=files[path];if(!file)throw Error('Caminho não verificado');
 const response=await fetch(BASE+path,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-cache',signal});
 if(!response.ok)throw Error('HTTP '+response.status);
 const mime=(response.headers.get('content-type')||'').split(';')[0].toLowerCase();
 if(!['text/plain','text/markdown','text/x-markdown','application/json'].includes(mime))throw Error('Tipo não textual');
 if(Number(response.headers.get('content-length'))>LIMIT)throw Error('Arquivo excede o limite');
 let bytes;
 if(response.body?.getReader){const reader=response.body.getReader(),chunks=[];let size=0;
  try{for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>LIMIT||size>file.size){await reader.cancel();throw Error('Tamanho diferente do snapshot')}chunks.push(value)}}
  finally{reader.releaseLock()}
  bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 }else{const ab=await response.arrayBuffer();if(ab.byteLength>LIMIT)throw Error('Arquivo excede o limite');bytes=new Uint8Array(ab)}
 if(bytes.length!==file.size)throw Error('Tamanho diferente do snapshot');
 if(!crypto?.subtle)throw Error('Verificação exige Web Crypto');
 const prefix=new TextEncoder().encode('blob '+bytes.length+'\0'),joined=new Uint8Array(prefix.length+bytes.length);joined.set(prefix);joined.set(bytes,prefix.length);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',joined)),x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==file.sha)throw Error('Arquivo alterado; revalide o catálogo');
 return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
}
function load(options={}){
 if(options.confirm!==true)return Promise.resolve({ok:false,reason:'confirmation-required',...status()});
 if(pending)return pending;
 const run=++ticket;controller=new AbortController();const signal=controller.signal;
 const timer=setTimeout(()=>controller?.abort(),12000);
 state={...state,phase:'loading',errors:[]};emit();
 pending=(async()=>{
  const output=[],errors=[];
  try{
   const raw=await fetchVerified('index.json',signal),index=JSON.parse(raw);
   if(index.version!==1||!Array.isArray(index.documents)||index.documents.length>24)throw Error('Esquema de catálogo não reconhecido');
   const seen=new Set();
   for(const entry of index.documents){
    const path=entry?.path;
    if(entry?.enabled!==true||entry.layer!=='fofoca'||typeof path!=='string'||!path.startsWith('textos/')||!Object.hasOwn(files,path)||seen.has(path))continue;
    seen.add(path);
    try{const text=await fetchVerified(path,signal);output.push({title:String(entry.title||entry.id).slice(0,180),text})}
    catch(e){errors.push(path+': '+e.message)}
   }
   if(run!==ticket)return {ok:false,reason:'cancelled',...status()};
   docs=output;state={...state,phase:errors.length?'partial':'ready',count:docs.length,checkedAt:new Date().toISOString(),errors};
  }catch(e){if(run!==ticket)return {ok:false,reason:'cancelled',...status()};docs=[];state={...state,phase:'error',count:0,checkedAt:new Date().toISOString(),errors:[e.message]}}
  meta();emit();return {ok:state.phase==='ready'||state.phase==='partial'&&state.count>0,...status()};
 })().finally(()=>{clearTimeout(timer);pending=null;controller=null});
 return pending;
}
function mount(container){
 const host=typeof container==='string'?document.querySelector(container):container;if(!host)return null;
 if(host.querySelector('[data-sarau-source]'))return host;
 const box=document.createElement('section');box.dataset.sarauSource='';box.style.cssText='display:grid;gap:8px;font:inherit;color:inherit';
 const title=document.createElement('h3');title.textContent='Sarau · Fofoteca pública';
 const note=document.createElement('small');note.textContent='Opcional. Consulta apenas os textos de prévia verificados. Nenhum documento local é enviado.';
 const p=document.createElement('small');p.setAttribute('role','status');
 const list=document.createElement('ul');
 const loadBtn=document.createElement('button');loadBtn.type='button';loadBtn.textContent='Conectar textos públicos';loadBtn.onclick=()=>load({confirm:true});
 const stop=document.createElement('button');stop.type='button';stop.textContent='Desconectar';stop.onclick=clear;
 function render(){const s=status();loadBtn.disabled=s.phase==='loading';p.textContent=s.phase+' · '+s.count+' texto(s) · '+(s.errors.join(' | ')||'local/session');list.replaceChildren(...documents().map(d=>{const li=document.createElement('li');li.textContent=d.title;return li}))}
 box.append(title,note,loadBtn,stop,p,list);host.append(box);window.addEventListener('sarau:source',()=>{if(box.isConnected)render()});render();return host;
}
window.SarauCatalogLocal=Object.freeze({version:'D7',sources:()=>Object.keys(files).map(path=>({url:BASE+path,...files[path]})),load,clear,status,documents,mount});
})();
