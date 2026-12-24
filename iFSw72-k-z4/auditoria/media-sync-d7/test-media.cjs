const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const files=dir=>fs.readdirSync(dir);
const jsname=(r,n)=>path.join(r,'kard-b/js',files(path.join(r,'kard-b/js')).find(f=>f.endsWith(n)));
const scripts=(s)=>Array.from(s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi));
const inline=(file,n)=>scripts(fs.readFileSync(file,'utf8')).find(m=>m[1].includes('data-engine="'+n+'"'))?.[2];
function env(href,parent,store=new Map()){
 const listeners={},docListeners={},frames=[],dots={},dataset={};
 const event=(dict)=>({addEventListener(k,f){(dict[k]??=[]).push(f)},dispatchEvent(e){for(const f of dict[e.type]||[])f(e)}});
 function dot(){return {dataset:{},innerHTML:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},hasAttribute(k){return k in this.attrs},...event({})}}
 dots['tts-dot']=dot();dots['sfx-dot']=dot();
 const document={documentElement:{dataset},body:{dataset:{}},baseURI:href,getElementById:k=>dots[k],querySelectorAll:()=>frames,...event(docListeners)};
 let pending,starts=0,attacks=0,cancels=0;
 const start=()=>{starts++;return new Promise(r=>pending=r)};
 class AudioNode {constructor(){this.gain={value:1};this.frequency={cancelScheduledValues(){},setValueAtTime(){},exponentialRampToValueAtTime(){}};this.volume={};} connect(){return this}toDestination(){return this}triggerAttackRelease(){attacks++}releaseAll(){}triggerRelease(){}dispose(){}}
 const win={document,location:new URL(href),localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{userActivation:{isActive:true}},KOBBus:{setEnabled(v){if(!v)cancels++}},speechSynthesis:{cancel(){cancels++}},Tone:{start,Limiter:AudioNode,Gain:AudioNode,Reverb:AudioNode,FeedbackDelay:AudioNode,Synth:AudioNode,PolySynth:AudioNode,FMSynth:AudioNode,MembraneSynth:AudioNode,now:()=>0,Transport:{stop(){},cancel(){}}},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts.detail}},URL,console,setTimeout,clearTimeout,setInterval,clearInterval,performance,...event(listeners)};
 win.window=win;win.parent=parent||win;
 const context=vm.createContext(win),run=s=>vm.runInContext(s,context);run('window=globalThis;'); if(!parent)run('parent=window');
 return {win:run("window"),frames,dots,run,store,stats:()=>({starts,attacks,cancels}),resolve:()=>pending?.()};
}
function frame(host,child,opts={}){
 const f={isConnected:true,hasAttribute:k=>k==='srcdoc'&&!!opts.srcdoc,get contentWindow(){if(opts.opaque)throw Error('opaque');return child.win},matches:s=>s==='iframe.win-frame'};
 host.frames.push(f);return f;
}
function setupHost(r,monolith){
 const h=env('https://example.test/z2/index.html');
 for(const n of ['12-tts.js','13-sfx.js'])h.run(monolith?inline(monolith,n):fs.readFileSync(jsname(r,n),'utf8'));
 if(monolith){const bridge=inline(monolith,'72b-media-sync.js');if(bridge)h.run(bridge)}
 else{const p=path.join(r,'kard-b/js/72b-media-sync.js');if(fs.existsSync(p))h.run(fs.readFileSync(p,'utf8'))}
 return h;
}
function child(h,r,opts={}){
 const c=env('https://example.test/z2/apps/universo/monada.html',h.win,h.store);
 const f=frame(h,c,opts);
 const raw=fs.readFileSync(path.join(r,'apps/universo/monada.html'),'utf8');
 const start=raw.indexOf('  const TTS_ICONS =',raw.indexOf('1. TTS'));
 const stop=raw.indexOf('  /* =========================================================\n     3. ARCHETYPES ENGINE',start);
 assert(start>=0&&stop>start);
 c.run('(()=>{const ROOT=document.documentElement,TTS_DOT=document.getElementById("tts-dot"),SFX_DOT=document.getElementById("sfx-dot"),TTS_STORAGE_KEY="di_ttsEnabled"; const getUserHash=()=>({h1:188,h2:210});'+raw.slice(start,stop)+'\napplyTTS(getInitialTTS());'+(raw.includes('applySFX(getInitialSFX(),{silent:true})')?'applySFX(getInitialSFX(),{silent:true});':'SND.enabled=getInitialSFX();ROOT.dataset.sfx=SND.enabled?"on":"off";SFX_DOT.dataset.sfxActive=String(SND.enabled);')+'})();');
 const peer=inline(path.join(r,'apps/universo/monada.html'),'72b-media-peer.js');if(peer)c.run(peer);
 return {...c,f};
}
const state=e=>[e.win.DualTTS.get(),e.win.DualSFX.get(),e.dots['tts-dot'].dataset.ttsActive,e.dots['sfx-dot'].dataset.sfxActive];
const expect=(e,on)=>assert.deepEqual(state(e),[on,on,String(on),String(on)]);
const toggle=(e,on)=>{e.win.DualTTS.set(on);e.win.DualSFX.set(on,{silent:true})};
(async()=>{
 for(const [label,dir] of [['Z1 anterior',process.argv[3]],['Z2 anterior',process.argv[4]]]){
   if(!dir)continue;const h=setupHost(dir);const c=child(h,dir);toggle(h,false);const parentToChild=state(c)[0]===false&&state(c)[1]===false;toggle(c,true);const childToParent=state(h)[0]===true&&state(h)[1]===true;assert(!parentToChild&&!childToParent);console.log(label+': divergência reproduzida (VM, módulos originais)');
 }
 const variants=[null,...files(path.join(root,'monolito')).filter(f=>f.startsWith('iFSw')&&f.endsWith('.html')).map(f=>path.join(root,'monolito',f)),...files(root).filter(f=>f.startsWith('iFSw72-KardB')&&f.endsWith('.html')).map(f=>path.join(root,f))];
 for(const file of variants){
  const h=setupHost(root,file),c=child(h,root);expect(h,true);expect(c,true);
  toggle(h,false);expect(h,false);expect(c,false);
  toggle(c,true);expect(h,true);expect(c,true);
  toggle(c,false);expect(h,false);expect(c,false);
  const d=child(h,root);expect(d,false);
  toggle(d,true);expect(h,true);expect(c,true);expect(d,true);
  const x=env('https://evil.test/z2/apps/universo/monada.html',h.win);frame(h,x);
  assert.equal(h.win.KOBMediaSync.request(x.win,'tts',false),false);
  const o=env('https://example.test/z2/apps/universo/monada.html',h.win);frame(h,o,{opaque:true});
  assert.equal(h.win.KOBMediaSync.request(o.win,'tts',false),false);
  const s=env('https://example.test/z2/apps/universo/monada.html',h.win);frame(h,s,{srcdoc:true});
  assert.equal(h.win.KOBMediaSync.request(s.win,'tts',false),false);
  c.f.isConnected=false;assert.equal(h.win.KOBMediaSync.request(c.win,'tts',false),false);
  assert.equal(h.win.KOBMediaSync.request(h.win,'sfx',false),false);
  assert.equal(h.win.KOBMediaSync.request(d.win,'sfx','false'),false);
  expect(h,true);
  assert.equal(h.stats().starts,0,'programmatic sync must not trigger audio');
  assert.equal(d.stats().starts,0);
  // A sound requested just before OFF must not attack once audio preparation resolves.
  const pending=h.win.KOBSonoro.sfx('bubble');toggle(h,false);h.resolve();assert.equal(await pending,false);assert.equal(h.stats().attacks,0);
  assert(h.stats().cancels>0&&d.stats().cancels>0);
  console.log((file?path.basename(file):'modular')+': OK bidirectional, boot/reopen, multiple frames, reject unknown/opaque/srcdoc, no echo SFX, delayed mute, TTS cancel');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
