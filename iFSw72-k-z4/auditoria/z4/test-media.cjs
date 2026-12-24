const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../../kard-b/js/72b-media-sync.js'),'utf8');
const loc={origin:'https://test.invalid',href:'https://test.invalid/iFSw72-k-z4/index-monada-trusted.html'};
let tts=true,sfx=true,hostStops=0;const events={};
function peer(file){let stops=0,last={};const w={location:{origin:loc.origin,href:new URL('apps/universo/'+file,loc.href).href},KOBMediaPeer:{stopOwned(){stops++},apply(state){last=state}}};return {w,stops:()=>stops,last:()=>last,frame:{isConnected:true,hasAttribute:()=>false,contentWindow:w}}}
const m=peer('monada.html'),n=peer('nanai.html'),c=peer('ctdi.html'),x=peer('domrii.html'),frames=[m.frame,n.frame,c.frame,x.frame];
const doc={baseURI:loc.href,querySelectorAll:()=>frames,addEventListener(){}};
const w={KOBLLUX:{stopSpeech(){hostStops++}},DualTTS:{get:()=>tts,set(v){tts=v;events['dual:tts-change']()}},DualSFX:{get:()=>sfx,set(v){sfx=v;events['dual:sfx-change']()}},addEventListener(k,f){events[k]=f}};
vm.runInNewContext(src,{window:w,document:doc,location:loc,URL});const b=w.KOBMediaSync;
assert.equal(b.claimSpeech(w),true);assert.equal(b.speechOwner(),'host');
assert.equal(b.ready(m.w),true);assert.equal(hostStops,0);assert.equal(b.speechOwner(),'host');
assert.equal(b.claimSpeech(m.w),true);assert.equal(hostStops,1);assert.equal(b.speechOwner(),'peer');
assert.equal(b.claimSpeech(m.w),true);assert.equal(m.stops(),0);
assert.equal(b.claimSpeech(n.w),true);assert.equal(m.stops(),1);
b.releaseSpeech(m.w);assert.equal(b.speechOwner(),'peer');assert.equal(b.claimSpeech(x.w),false);
assert.equal(b.request(c.w,'tts',false),true);assert.equal(m.last().tts,false);assert.equal(n.last().tts,false);assert.equal(b.claimSpeech(c.w),false);
assert.equal(b.request(n.w,'sfx',false),true);assert.equal(c.last().sfx,false);
b.releaseSpeech(n.w);assert.equal(b.speechOwner(),'none');
console.log('PASS owner transfer, no stop on idle peer boot, stale release, deny unrelated peer, bidirectional TTS/SFX');
