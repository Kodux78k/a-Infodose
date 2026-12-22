/* kob.tts.js · KOBLLUX v13 · ∆° */
(function(){
'use strict';
if (window.KOBLLUX?.tts) return;
if (!window.KOBLLUX?.core){ console.warn('[kob.tts] core ausente'); return; }

const K = window.KOBLLUX;
const { state, ARCHETYPES, storage, hexToRgba } = K;
const $  = (s,r=document)=>r.querySelector(s);
const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;

const BTN_PLAY = $('#btn-play');
const frame = $('#content-frame') || $('#frame') || $('#navFrame') || document.querySelector('iframe');

const outline = (() => {
  let el = document.getElementById('kob-tts-outline');
  if(!el){
    el = document.createElement('div');
    el.id = 'kob-tts-outline';
    el.style.cssText='position:absolute;pointer-events:none;display:none;border:2px solid transparent;border-radius:6px;transition:left .18s,top .18s,width .18s,height .18s';
    (document.querySelector('.content') || document.getElementById('main-content') || document.body).appendChild(el);
  }
  return el;
})();

function scanBlocks(){
  try{
    const sel='h1,h2,h3,p,li,blockquote,pre,td,th';
    if(frame && frame.contentWindow){
      const doc=frame.contentDocument||frame.contentWindow.document;
      const nodes=[...doc.querySelectorAll(sel)].filter(n=>(n.innerText||'').trim());
      if(nodes.length){ state.blocks=nodes; state.currentBlockIdx=0; return; }
    }
  }catch(e){}
  const local=[...(document.querySelectorAll('h1,h2,h3,p,li,blockquote,pre,td,th'))].filter(n=>(n.innerText||'').trim());
  state.blocks=local; state.currentBlockIdx=0;
}

function rebuildBlocks(){ scanBlocks(); setStatus(); }
function setStatus(){
  const el=$('#tts-status'); if(!el) return;
  el.textContent = state.blocks.length ? `${Math.min(state.currentBlockIdx+1,state.blocks.length)}/${state.blocks.length}` : '0/0';
}

function showOutlineFor(node){
  if(!outline || !node){ if(outline) outline.style.display='none'; return; }
  try{
    const r=node.getBoundingClientRect();
    if(node.ownerDocument!==document && frame){
      const fr=frame.getBoundingClientRect();
      outline.style.left=(fr.left+r.left)+'px'; outline.style.top=(fr.top+r.top)+'px';
    } else {
      outline.style.left=(r.left+scrollX)+'px'; outline.style.top=(r.top+scrollY)+'px';
    }
    outline.style.width=(r.width+8)+'px'; outline.style.height=(r.height+8)+'px';
    outline.style.display='block';
  }catch{ outline.style.display='none'; }
}
function hideOutline(){ if(outline) outline.style.display='none'; }

function findVoiceByNamePart(part){
  if(!synth) return null;
  const voices=synth.getVoices()||[];
  return voices.find(v=>v.name&&v.name.toLowerCase().includes(String(part||'').toLowerCase()))
      || voices.find(x=>/pt/i.test(x.lang)) || voices[0] || null;
}

function speakCurrent(){
  if(!state.blocks.length) rebuildBlocks();
  if(state.currentBlockIdx>=state.blocks.length){ stopSpeech(); return; }
  const el=state.blocks[state.currentBlockIdx];
  const arch=ARCHETYPES[state.archIdx]||ARCHETYPES[0];
  const txt=(el?.innerText||'').trim();
  if(!txt){ state.currentBlockIdx++; setStatus(); return speakCurrent(); }

  const engine=window.KOBLLUX_VOICE_ENGINE;
  if(engine?.activateArchetype && engine?.speakWithCurrentArchetype){
    try{
      engine.activateArchetype(arch.id);
      const ok=engine.speakWithCurrentArchetype(txt,{
        onStart(){ showOutlineFor(el); setStatus(); },
        onEnd(){ if(state.isSpeaking){ state.currentBlockIdx++; setTimeout(speakCurrent,120); } },
        onError(){ state.currentBlockIdx++; speakCurrent(); }
      });
      if(ok) return;
    }catch(e){ console.warn('[kob.tts] engine falhou, fallback', e); }
  }

  if(!synth) return;
  try{ synth.cancel(); }catch{}
  const u=new SpeechSynthesisUtterance(txt);
  const voice=findVoiceByNamePart(arch.voice);
  if(voice) u.voice=voice;
  if(arch.lang) u.lang=arch.lang;
  u.rate=arch.rate??1; u.pitch=arch.pitch??1;
  u.onstart=()=>{ showOutlineFor(el); setStatus(); };
  u.onend=()=>{ if(state.isSpeaking){ state.currentBlockIdx++; setStatus(); setTimeout(speakCurrent,120); } };
  u.onerror=()=>{ if(state.isSpeaking){ state.currentBlockIdx++; speakCurrent(); } };
  synth.speak(u);
}

function startSpeech(){
  if(!state.blocks.length) rebuildBlocks();
  if(!state.blocks.length) return;
  state.isSpeaking=true;
  if(BTN_PLAY) BTN_PLAY.textContent='■';
  speakCurrent();
}
function stopSpeech(){
  state.isSpeaking=false;
  try{ synth && synth.cancel(); }catch{}
  if(BTN_PLAY) BTN_PLAY.textContent='▶';
  hideOutline(); setStatus();
}

function speakText(txt,opts){
  try{
    const text=String(txt||'').trim(); if(!text) return false;
    const engine=window.KOBLLUX_VOICE_ENGINE;
    if(engine?.speakWithCurrentArchetype){
      if(opts?.arch) engine.activateArchetype(opts.arch);
      return engine.speakWithCurrentArchetype(text,{
        onStart:opts?.onStart, onEnd:opts?.onEnd, onError:opts?.onError
      });
    }
    const synthL=window.speechSynthesis; if(!synthL) return false;
    const u=new SpeechSynthesisUtterance(text);
    const arch=ARCHETYPES[state.archIdx]||ARCHETYPES[0];
    const voice=findVoiceByNamePart(opts?.voice||arch.voice); if(voice) u.voice=voice;
    u.rate=opts?.rate ?? arch.rate ?? 1;
    u.pitch=opts?.pitch ?? arch.pitch ?? 1;
    u.lang=opts?.lang || arch.lang || 'pt-BR';
    try{ synthL.cancel(); }catch{}
    synthL.speak(u);
    return true;
  }catch(e){ console.warn('[kob.tts] speakText',e); return false; }
}

// Botões de controle
$('#tts-on')   ?.addEventListener('click',()=> state.isSpeaking ? stopSpeech() : startSpeech());
$('#tts-next') ?.addEventListener('click',()=>{ state.currentBlockIdx=Math.min(state.blocks.length-1,state.currentBlockIdx+1); state.isSpeaking ? speakCurrent() : showOutlineFor(state.blocks[state.currentBlockIdx]); setStatus(); });
$('#tts-prev') ?.addEventListener('click',()=>{ state.currentBlockIdx=Math.max(0,state.currentBlockIdx-1); state.isSpeaking ? speakCurrent() : showOutlineFor(state.blocks[state.currentBlockIdx]); setStatus(); });
$('#tts-stop') ?.addEventListener('click',()=> stopSpeech());
$('#tts-reset')?.addEventListener('click',()=>{ state.currentBlockIdx=0; rebuildBlocks(); setStatus(); });
$('#tts-reread')?.addEventListener('click',()=>{ state.currentBlockIdx=0; startSpeech(); });
$('#tts-grid') ?.addEventListener('click',()=>{ const p=storage.get('prefs',{}); p.outline=!p.outline; storage.set('prefs',p); });
$('#tts-sel')  ?.addEventListener('click',()=>{
  const s=String(window.getSelection?.()||'').trim();
  if(!s) return;
  speakText(s);
});

// Clique em bloco de texto → lê
document.addEventListener('click',ev=>{
  const sel='h1,h2,h3,p,li,blockquote,pre,td,th';
  const t=ev.target.closest?.(sel); if(!t) return;
  if(t.closest('#kobllux_barra') || t.closest('.kob-tts-dock')) return;
  rebuildBlocks();
  let idx=state.blocks.findIndex(b=>b===t);
  if(idx<0){ const tx=(t.innerText||'').trim(); idx=state.blocks.findIndex(b=>(b.innerText||'').trim()===tx); }
  if(idx>=0) state.currentBlockIdx=idx;
  showOutlineFor(state.blocks[state.currentBlockIdx]);
  if(!state.isSpeaking) setStatus();
  const prefs=storage.get('prefs',{outline:true,clickToSpeak:true});
  if(prefs.clickToSpeak){ state.isSpeaking=true; startSpeech(); }
},{passive:true});

// Boot
try{
  const last=localStorage.getItem('kobllux:ultima-url');
  if(last && frame && ('src' in frame)) frame.src=last;
}catch{}
setStatus();

// Expor
window.KOBLLUX = Object.assign(window.KOBLLUX,{
  tts: true,
  startSpeech, stopSpeech, rebuildBlocks, speakText, scanBlocks
});

console.log('[kob.tts] ✓');
})();