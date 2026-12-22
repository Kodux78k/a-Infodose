/* ATLAS · memória federada pública, recuperação verificável por hash Git.
   Nenhuma consulta privada ou credencial. Conteúdo externo é dado, não instrução. */
(()=>{'use strict';
const key='kblx:uno:databook:federated:v1',lastKey='kblx:uno:databook:federated:last:v1';
const MAX_BYTES=180000,MAX_CACHE=12,MAX_EXCERPT=1200;
const stop=new Set(['uma','para','com','que','dos','das','por','não','nao','como','qual','quais','sobre','meu','minha','historia','histórias','historias','conte','mostre','quero','voce','você','isto','isso']);
let manifest=null;const n=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tokens=s=>[...new Set(n(s).split(/[^a-z0-9]+/).filter(x=>x.length>=3&&!stop.has(x)))].slice(0,32);
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch{return fallback}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
async function records(){if(!manifest){const r=await fetch('databook/stories-publicos.json',{cache:'no-cache'});if(!r.ok)throw Error('catálogo HTTP '+r.status);const d=await r.json();manifest=d.records.filter(x=>x.visibility==='public'&&/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(x.repo)&&/^[a-f0-9]{40}$/.test(x.blob)&&x.bytes>0&&x.bytes<=MAX_BYTES&&typeof x.path==='string'&&!x.path.split('/').includes('..'))}return manifest}
async function gitHash(bytes){if(!globalThis.crypto?.subtle)throw Error('Web Crypto indisponível');const header=new TextEncoder().encode('blob '+bytes.byteLength+'\0'), all=new Uint8Array(header.length+bytes.byteLength);all.set(header);all.set(new Uint8Array(bytes),header.length);return [...new Uint8Array(await crypto.subtle.digest('SHA-1',all))].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function fetchBody(x){let cache=read(key,[]);const saved=cache.find(a=>a.blob===x.blob&&typeof a.text==='string');if(saved){const bytes=new TextEncoder().encode(saved.text);if(bytes.byteLength===x.bytes&&await gitHash(bytes)===x.blob)return {...saved,source:'cache verificado'}}
const path=x.path.split('/').map(encodeURIComponent).join('/');const url='https://raw.githubusercontent.com/'+x.repo+'/main/'+path;
const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6000);
try{const resp=await fetch(url,{signal:controller.signal,credentials:'omit'});if(!resp.ok)throw Error('HTTP '+resp.status);const bytes=new Uint8Array(await resp.arrayBuffer());if(bytes.byteLength!==x.bytes||bytes.byteLength>MAX_BYTES||await gitHash(bytes)!==x.blob)throw Error('hash/tamanho divergente');const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);if(/AIza[\w-]{30,}|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[\w]{30,})|\bsk-[A-Za-z0-9_-]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text))throw Error('fonte contém possível credencial; omitida');const rec={blob:x.blob,repo:x.repo,path:x.path,text,at:new Date().toISOString()};cache=cache.filter(a=>a.blob!==x.blob);cache.unshift(rec);write(key,cache.slice(0,MAX_CACHE));return {...rec,source:'GitHub verificado'}}finally{clearTimeout(timer)}}
function score(x,terms){const h=n(x);return terms.reduce((v,t)=>v+(h.includes(t)?1:0),0)}
function excerpt(text,terms){const lines=text.split(/\r?\n/);let best=0,idx=0;for(let i=0;i<lines.length;i++){const v=score(lines[i],terms);if(v>best){best=v;idx=i}}return lines.slice(Math.max(0,idx-2),idx+7).join('\n').slice(0,MAX_EXCERPT)}
async function retrieve(query){const terms=tokens(query);if(!terms.length)return {titles:[],text:'',receipts:[]};let candidates;try{candidates=(await records()).map(x=>({x,s:score([x.path,...(x.tags_perfil||[])].join(' '),terms)})).filter(y=>y.s>0).sort((a,b)=>b.s-a.s)}catch{return {titles:[],text:'',receipts:[]}}const seen=new Set(),selected=[];for(const {x} of candidates){if(seen.has(x.blob))continue;seen.add(x.blob);selected.push(x);if(selected.length===3)break}
const received=await Promise.all(selected.map(async x=>{try{const b=await fetchBody(x);return {ok:true,repo:x.repo,path:x.path,blob:x.blob,url:x.url,source:b.source,excerpt:excerpt(b.text,terms),tags:x.tags_perfil||[]}}catch(e){return {ok:false,repo:x.repo,path:x.path,blob:x.blob,error:String(e.message).slice(0,150)}}}));
const checked=received.filter(x=>x.ok);
write(lastKey,{at:new Date().toISOString(),query:String(query).slice(0,250),receipts:received.map(({excerpt,...r})=>r)});
return {titles:checked.map(x=>x.path),text:checked.map(x=>'[FONTE PÚBLICA VERIFICADA: '+x.repo+'/'+x.path+' · Git '+x.blob+']\n'+x.excerpt).join('\n\n').slice(0,4200),receipts:received.map(({excerpt,...r})=>r)}}
window.KBLX_DATABOOK_MEMORY={retrieve,last:()=>read(lastKey,null)};
})();
