
/* 44 · Interatividade Total / 63 MXP, routed to the existing global engines. */
(()=>{'use strict';if(window.KOBBookActions)return;const G=window,C=G.IFSWCore;let vol=.8;let noteTimer;
function notify(message){const t=document.getElementById('toasterWrap');if(!t)return;const el=document.createElement('div');el.setAttribute('role','status');el.style.cssText='padding:12px 18px;border-radius:14px;background:#172431;color:#fff;border:1px solid #81d8d055;pointer-events:none;';el.textContent=message;t.replaceChildren(el);clearTimeout(noteTimer);noteTimer=setTimeout(()=>el.remove(),2200);}
G.toast=G.toast||notify;
function setVol(v){vol=Math.max(0,Math.min(1.5,Number(v)||0));try{const T=G.Tone;T?.getDestination()?.volume.rampTo(T.gainToDb(Math.max(.0001,vol)),.1);}catch(_){}return vol;}
G.__setMasterVol=setVol;G.__getMasterVol=()=>vol;
const availablePlayer=()=>G.KOBMPC||G.Player;
const A={play_trilha(){const p=availablePlayer();if(p?.resume)p.resume();else if(G.KOBMPC?.play)G.KOBMPC.play();else {G.dispatchEvent(new CustomEvent('kob:track:request',{detail:{when:'now'}}));notify('Trilha solicitada · requer Player Global');}},pause_trilha(){const p=availablePlayer();if(p?.pause)p.pause();else p?.stop?.();},mais_volume(){notify('Volume: '+Math.round(setVol(vol+.15)*100)+'%');},menos_volume(){notify('Volume: '+Math.round(setVol(vol-.15)*100)+'%');},chk_som(){notify('Tone: '+(G.Tone?'ativo':'indisponível')+' · SFX: '+(G.DualSFX.get()?'ON':'OFF'));},chk_arquetipos(){notify(G.KOBLLUX.getArchetypes().length+' arquétipos registrados');},chk_sfx(){if(G.DualSFX.get())G.KOBSonoro.sfx('portal transicao');else notify('SFX desligado');},chk_voz(){notify('TTS: '+(G.DualTTS.get()?'ON':'OFF'));},tts(){G.DualTTS.toggle();},ttsNext(){G.KOBLLUX.next();},ttsPrev(){G.KOBLLUX.prev();},ttsStop(){G.KOBLLUX.stopSpeech();},
soneto(f,d){
  if(G.__sonetoDocPlaying && G.KOBLLUX?.state?.isSpeaking){G.__sonetoDocPlaying=false;G.KOBSonoro?.stop?.();G.KOBLLUX?.stopSpeech?.();notify('♬ Soneto pausado');return;}
  const txt=String(d.text||'').trim();if(!txt){notify('Sem texto para o Soneto');return;}
  if(!G.DualTTS?.get()){notify('Ative o TTS primeiro.');return;}
  G.KOBSonoro?.sfx?.('portal');
  const ok=G.KOBArchRuntime?.say?.(txt,{onend:()=>{G.__sonetoDocPlaying=false;},onerror:()=>{G.__sonetoDocPlaying=false;notify('Voz indisponível.');}});
  if(!ok){G.__sonetoDocPlaying=false;notify('Voz indisponível.');return;}
  G.__sonetoDocPlaying=true;
  G.__d55SonetoOwner={sessionId:f.closest('.session-window')?.id,tabId:C.getActiveTab(f.closest('.session-window'))?.id};
  notify('♬ Soneto Sonoro ativo');
},
async md(f,d){
  const tab=C.getActiveTab(f.closest('.session-window'));
  let original=typeof tab?.originalText==='string'?tab.originalText:null;
  try{if(original===null&&tab?.docId)original=(await C.vault.get(tab.docId))?.text??null;}catch{}
  const txt=original!==null?G.KOBBeauty.convertSourceToMD(original):String(d.text||'');
  const b=new Blob([txt],{type:'text/markdown;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(tab?.title||'documento-ifsw').replace(/\.(txt|md|markdown)$/i,'')+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  notify('💾 .md salvo');
},chk_botoes(f,d){notify('Botão ativo · '+d.label);},proxima_cena(f){try{const n=[...f.contentDocument.querySelectorAll('h1,h2,h3,h4')].find(x=>x.getBoundingClientRect().top>100);if(n){n.scrollIntoView({behavior:'smooth'});return;}}catch(_){}f.contentWindow?.postMessage({type:'IFSW_BOOK_NAV',action:'next'},'*');},reiniciar(f){G.KOBLLUX.stopSpeech();try{f.contentWindow.scrollTo({top:0,behavior:'smooth'});}catch(_){f.contentWindow?.postMessage({type:'IFSW_BOOK_NAV',action:'top'},'*');}}};
const placeholders=new Set('doc_nome tag_ecossistema tag_modo tag_uso cena_titulo ident_arquetipos ident_fluxo estilo_microacao tema ARCH1 ARCH2 ARCH3 ARCH4 narrador falainicial sentir caos exp2 pedido fechofala resultado sec_titulo sec_resumo sec_ponto2 sec_ponto3 sec_contexto sec_acao ritual_nome ritual_contexto ritual_passo1 ritual_passo2 ritual_mantra chk_dor chk_virada chk_callouts chk_titulos chk_identidade ex_nota'.split(' '));
async function copy(text){try{await navigator.clipboard.writeText(text);notify('Copiado');return true;}catch(_){const box=document.createElement('textarea');box.value=text;box.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.append(box);box.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}box.remove();notify(ok?'Copiado':'Clipboard indisponível');return ok;}}
function handle(f,d){const w=f.closest('.session-window');if(!w||w.dataset.suspended==='true'||w.classList.contains('minimized'))return false;C.bringToFront(w);C.touchSession(w.id);if(d.action==='copy'){if(d.copied)notify('Copiado');else copy(String(d.text||''));return true;}if(d.action==='sfx'){if(G.DualSFX.get())G.KOBSonoro.sfx(String(d.desc||''));return true;}if(Object.hasOwn(A,d.action)){A[d.action](f,d);return true;}if(placeholders.has(d.action)){notify('Editável: '+String(d.label||d.action).slice(0,60));return true;}notify('Ação sem motor: '+String(d.action||'').slice(0,60));return false;}
G.KOBBookActions={handle,actions:A,copy,setVolume:setVol};
// Trinity TTS: delegates to the same queue, never cancels speech independently.
G.TrinityTTS={__loaded:true,speak:(t,o)=>G.DualTTS.get()&&G.KOBBus.say(t,o),injectJokers(selector){const r=selector?document.querySelector(selector):document;if(!r)return;r.querySelectorAll('.msg-block.ai').forEach(b=>{if(b.dataset.trinityAttached)return;const x=document.createElement('button');x.type='button';x.className='tool-btn';x.textContent='[> ]';x.title='Ler com Trinity';x.dataset.ttsIgnore='';x.onclick=()=>G.TrinityTTS.speak(b.dataset.raw||b.innerText);(b.querySelector('.msg-tools')||b).prepend(x);b.dataset.trinityAttached='1';});},attachPlayable(s){this.injectJokers(s);}};document.addEventListener('infodx:rendered',()=>G.TrinityTTS.injectJokers('#chat-container'));
})();

