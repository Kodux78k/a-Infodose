const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const R=path.resolve(__dirname,'../..'),guard=fs.readFileSync(path.join(R,'kard-b/js/50-tts-guard.js'),'utf8');
const base='https://www.infodose.com.br/iFSw72-k-z4/index-monada-trusted.html';
const window={},document={baseURI:base};vm.runInNewContext(guard,{window,document,URL});const g=window.Delta41TTS;
const url=f=>new URL('apps/'+f,base).href;
function frame(href,policy,extras={}){const w={location:{href},document:{documentElement:{dataset:policy?{ttsOwner:policy}:{}},body:{dataset:{}},querySelector:()=>null},...extras};return {dataset:{},contentWindow:w}}
let f=frame(url('universo/Texto-book.html'),'session');g.bind(f,{url:f.contentWindow.location.href,ttsOwner:'document'});assert.equal(f.dataset.ttsOwner,'session');assert.equal(g.owns(f),false);
const click={};assert.equal(g.allow(f,click),true);assert.equal(g.allow(f,click),false);
g.bind(f,{url:f.contentWindow.location.href,ttsOwner:'document',ttsOwnerExplicit:true});assert.equal(g.owns(f),true);
for(const file of ['78Frames.html','78F.html','monada.html','nanai.html','ctdi.html','slice.html']){f=frame(url('universo/'+file));g.bind(f,{url:f.contentWindow.location.href});assert.equal(g.owns(f),true,file);}
f=frame(url('universo/Texto-book.html'),'session');g.bind(f,{url:url('universo/monada.html'),ttsOwner:'document'});assert.equal(g.owns(f),false);
f=frame('https://www.infodose.com.br/qualquer.html',null,{DualTTS:{get:()=>true}});g.bind(f,{url:f.contentWindow.location.href,ttsOwner:'document'});assert.equal(g.owns(f),false);
f=frame('https://www.infodose.com.br/reader.html',null,{KOBBus:{speak(){}}});g.bind(f,{url:f.contentWindow.location.href});assert.equal(g.owns(f),true);
f={dataset:{},contentWindow:{get document(){throw Error('cross origin')},get location(){throw Error('cross origin')}}};g.bind(f,{url:'https://other.example/book.html'});assert.equal(g.owns(f),false);assert.equal(g.defaultMode('https://other.example/iFSw72-k-z4/apps/universo/monada.html'),'auto');
console.log('PASS Texto Book passive even with legacy Doc; deduplicated event; explicit choice respected; own readers retained; navigation; foreign origin not promoted');
const html=fs.readFileSync(path.join(R,'apps/universo/Texto-book.html'),'utf8');assert.match(html,/<html[^>]*data-tts-owner="session"/);assert.match(html,/<section id="preview" data-kob-book-root>/);
console.log('PASS Texto Book exposes the rendered book as the reader root');
// Exercise the real KOBBus same-origin listener against a passive document.
const busSource=fs.readFileSync(path.join(R,'kard-b/js/64-39-kob-bus.js'),'utf8');
let read=0,spoken=0,childClick,hostClick;
const childDoc={documentElement:{dataset:{ttsOwner:'session'}},body:{dataset:{}},querySelector:()=>null,addEventListener(k,f){if(k==='click')childClick=f}};
const childWindow={document:childDoc,location:{href:url('universo/Texto-book.html')}};
const frame2={id:'f',dataset:{},src:childWindow.location.href,contentDocument:childDoc,contentWindow:childWindow,closest:()=>null,addEventListener(){},isConnected:true};
g.bind(frame2,{url:frame2.src,ttsOwner:'document'});
const hostDoc={baseURI:base,readyState:'complete',documentElement:{dataset:{}},body:{dataset:{}},querySelectorAll:()=>[frame2],addEventListener(k,f){if(k==='click')hostClick=f}};
const host={Delta41TTS:g,DualTTS:{get:()=>true},KOBLLUX:{readClick(){read++;return true}},KOBArchRuntime:{say(){spoken++}},CobTheme:{syncFrame(){}},addEventListener(){},MutationObserver:class{observe(){}}};
vm.runInNewContext(busSource,{window:host,document:hostDoc,location:{origin:'https://www.infodose.com.br',href:base},URL,MutationObserver:host.MutationObserver,localStorage:{getItem:()=>null,setItem(){}},console});
assert.equal(typeof childClick,'function');const el={nodeType:1,tagName:'P',ownerDocument:childDoc,closest:()=>null,innerText:'Texto para o leitor',childNodes:[{nodeType:3,textContent:'Texto'}]};
let e={isTrusted:true,target:el};childClick(e);childClick(e);assert.equal(read,1);assert.equal(spoken,0);childClick({isTrusted:false,target:el});assert.equal(read,1);
host.KOBLLUX.readClick=()=>{read++;return false};childClick({isTrusted:true,target:el});assert.equal(spoken,1);
host.KOBBus.setEnabled(false);childClick({isTrusted:true,target:el});assert.equal(spoken,1);
console.log('PASS actual KOBBus iframe click: one host block read; synthetic click ignored; plain fallback once; TTS off blocks');
