/* Δ65: original KOB-HARD Sonoro v84 musical core + iFSw adapter. */
(()=>{
'use strict';
/* Tone.js 14.8.49: exact bundle supplied in KOB-HARD. Lazy, synchronous insertion preserves user activation. */
function loadTone(){
  if(window.Tone) return window.Tone;
  const payload=document.getElementById('d65-tone-inline');
  if(!payload?.textContent) throw Error('Bundle Tone ausente');
  const tag=document.createElement('script');
  tag.textContent=payload.textContent;
  document.head.appendChild(tag);
  tag.remove();
  if(!window.Tone) throw Error('Tone não inicializado');
  return window.Tone;
}
window.KOBLoadTone=()=>{try{return Promise.resolve(loadTone())}catch(e){return Promise.reject(e)}};
function unlock(){
  try { const T=loadTone(); return Promise.resolve(T.start()).then(()=>T.context.state==='running',()=>false); }
  catch(e){ console.warn('[Soneto Δ65]',e); return Promise.resolve(false); }
}
let sonoroStarted = false;
let sonoroPlaying = false;
let sonoroPart = null;
let sonoroSynths = {};
let sonoroReverb = null;
let sonoroDelay = null;
let sonoroAnalyser = null;
let sonoroSpanElements = [];
let sonoroRaf = null;
/* [v84] estado do arranjo em camadas */
let sonoroPadFilter = null;
let sonoroLimiter = null, sonoroBase = null, sonoroKind = 'softKey', sonoroTrack = true, sonoroTonic = 57;
let sonoroModes = {}, sonoroVoices = {}, sonoroFading = [], sonoroStack = [], sonoroLead = null, sonoroTL = null;
let sonoroPrevChord = null, sonoroPivot = false, sonoroPivotFrom = null, sonoroBarN = 0, sonoroEnterBar = 0, sonoroChordRoot = 0;

const SONORO_SCALES = {
  melancolia: ['A3','B3','C4','D4','E4','F4','G#4','A4','B4','C5','D5','E5','F5','G#5','A5'],
  alegria:    ['C4','D4','E4','G4','A4','C5','D5','E5','G5','A5','C6','D6','E6','G6','A6'],
  misterio:   ['C4','D4','E4','F#4','G#4','A#4','C5','D5','E5','F#5','G#5','A#5','C6','D6','E6'],
  sonho:      ['F3','G3','A3','B3','C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5'],
  oriental:   ['A3','A#3','D4','E4','F4','A4','A#4','D5','E5','F5','A5'],
  cyberpunk:  ['E3','F3','G#3','A3','B3','C4','D4','E4','F4','G#4','A4','B4','C5','D5','E5']
};

const SONORO_ALPHABET = 'abcdefghijklmnopqrstuvwxyzáàãâéêíóôõúçñ';

function sonoroToneAvailable() {
  return typeof Tone !== 'undefined' && Tone;
}

function makePluck(volume, destination){
  if(window.isSecureContext && typeof window.AudioWorkletNode==='function'){
    const p=new Tone.PluckSynth({attackNoise:.3,dampening:4600,resonance:.9});
    p.volume.value=volume; p.connect(destination); return p;
  }
  const p=new Tone.Synth({oscillator:{type:'triangle'},envelope:{attack:.003,decay:.3,sustain:0,release:.5}}).connect(destination);
  p.volume.value=volume-8;
  return {triggerAttack:(n,t)=>p.triggerAttackRelease(n,.10,t),dispose:()=>p.dispose()};
}

function initSonoroEngine() {
  if (!sonoroToneAvailable()) return false;
  if (sonoroStarted) return true;

  const wet = profile.reverb / 100;

  sonoroMaster = new Tone.Gain(.52).toDestination();
  sonoroLimiter = new Tone.Limiter(-2).connect(sonoroMaster);            /* [v84] camadas somam → limiter protege */
  sonoroReverb = new Tone.Reverb({ decay: 3.5, wet }).connect(sonoroLimiter);
  sonoroDelay  = new Tone.FeedbackDelay('8n', 0.25).connect(sonoroReverb);

  sonoroAnalyser = new Tone.Waveform(128);
  sonoroLimiter.connect(sonoroAnalyser);

  /* [v84] lead = 1 voz por arquétipo, criada sob demanda (kobBuildVoice). Abaixo só o que é COMPARTILHADO. */
  sonoroSynths.quote = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3,
    modulationIndex: 4,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.08, decay: 0.4, sustain: 0.3, release: 1.8 }
  }).connect(sonoroReverb);
  sonoroSynths.quote.volume.value = -16;
  try { sonoroSynths.quote.maxPolyphony = 8; } catch(e){}

  /* pluck refeito: attackNoise .3 (menos "tick"), dampening 4600, resonance .9 (coda longa), via delay */
  { const pk=[0,1,2,3].map(()=>{ return makePluck(-2,sonoroDelay); }); let pi=0;
    sonoroSynths.pluck={triggerAttackRelease:(n,d,t)=>pk[pi++%4].triggerAttack(Array.isArray(n)?n[0]:n,t),set(){}, dispose(){ pk.forEach(p=>p.dispose()); }}; }

  sonoroSynths.bass = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 3.5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.4, sustain: 0.01, release: 1.2 }
  }).connect(sonoroLimiter);
  sonoroSynths.bass.volume.value = -3;

  /* pad de acordes (triângulo, ataque suave) — condução de vozes */
  sonoroSynths.pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.35, decay: 0.4, sustain: 0.55, release: 1.8 }
  }).connect(sonoroReverb);
  sonoroSynths.pad.volume.value = -27;
  try { sonoroSynths.pad.maxPolyphony = 2; } catch(e){}

  /* saw grave: pedal da tônica (ataque lento, passa-baixa) = o "chão" synthwave */
  sonoroPadFilter = new Tone.Filter(600, 'lowpass').connect(sonoroReverb);
  sonoroSynths.sawPad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.8, decay: 0.4, sustain: 0.7, release: 3.0 }
  }).connect(sonoroPadFilter);
  sonoroSynths.sawPad.volume.value = -39;
  try { sonoroSynths.sawPad.maxPolyphony = 1; } catch(e){}

  Tone.Transport.bpm.value = profile.bpm;
  sonoroStarted = true;
  return true;
}


/* ===== [v81] ARQUÉTIPO ⇄ TRILHA ⇄ TTS · modos, onda, reverb, BPM(rate), transposição(pitch) ===== */
const KOB_MODES={ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10],locrian:[0,1,3,5,6,8,10],harmMinor:[0,2,3,5,7,8,11],pentMaj:[0,2,4,7,9],pentMin:[0,3,5,7,10],wholetone:[0,2,4,6,8,10],blues:[0,3,5,6,7,10],hirajoshi:[0,2,3,7,8]};
/* [modo, onda, reverb wet] — KODUX = frígio (empréstimo modal sobre a tônica do texto) */
const KOB_ARCH_MUSIC={ATLAS:['dorian','triangle',.55],NOVA:['lydian','sine',.6],VITALIS:['mixolydian','triangle',.45],PULSE:['pentMin','square',.3],ARTEMIS:['aeolian','sine',.65],SERENA:['pentMaj','sine',.7],KAOS:['phrygian','triangle',.6],GENUS:['harmMinor','sine',.59],LUMINE:['ionian','triangle',.5],SOLUS:['hirajoshi','sine',.8],RHEA:['mixolydian','sine',.55],AION:['harmMinor','sine',.7],KODUX:['phrygian','sawtooth',.47],BLLUE:['blues','triangle',.5],JESUS:['ionian','sine',.75],KOBLLUX:['dorian','triangle',.5]};

const _amCache={};
function archTrackOn(){try{return localStorage.getItem('kob:arch:track')!=='0'}catch{return true}}
function getArchNow(){
  const a=String(window.KOBArchRuntime?.currentArch?.() || document.body.dataset.arch || 'KOBLLUX').toUpperCase();
  return KOB_ARCH_MUSIC[a]?a:'KOBLLUX';
}
function archVoice(a){
  const v=window.KOBLLUX?.getArchetypes?.().find(x=>String(x.id).toUpperCase()===a);
  return {rate:Number(v?.rate)||1,pitch:Number(v?.pitch)||1};
}
function KOB_ARCH2(){
  const a=String(document.documentElement.dataset.arch||'').toUpperCase();
  return a!==getArchNow()&&KOB_ARCH_MUSIC[a]?a:null;
}
function KOB_MIXVOICE(a){const A=archVoice(a),o=KOB_ARCH2();if(!o)return A;const B=archVoice(o);return {rate:(A.rate+B.rate)/2,pitch:(A.pitch+B.pitch)/2,mix:o};}
function archScale(base,arch){
  const am=KOB_ARCH_MUSIC[arch]; if(!am||!archTrackOn()||!sonoroToneAvailable()) return base;
  const k=arch+'|'+base[0]+'|'+(KOB_ARCH2()||''); if(_amCache[k]) return _amCache[k];
  const v=KOB_MIXVOICE(arch), shift=Math.max(-5,Math.min(5,Math.round(6*Math.log2(v.pitch||1)))); /* pitch do TTS → transposição */
  const root=Tone.Frequency(base[0]).toMidi()+shift, iv=KOB_MODES[am[0]], out=[];
  for(let i=0;i<15;i++) out.push(Tone.Frequency(root+Math.floor(i/iv.length)*12+iv[i%iv.length],'midi').toNote());
  return (_amCache[k]=out);
}
function archTriggers(text){
  const names=Object.keys(KOB_ARCH_MUSIC).slice().sort((a,b)=>b.length-a.length), out=[];
  const re=new RegExp('\\b('+names.join('|')+')\\b','gi'); let m;
  while((m=re.exec(text))) out.push({index:m.index,arch:m[1].toUpperCase()});
  return out;
}
function archMusicApply(arch){
  const am=KOB_ARCH_MUSIC[arch]; if(!am) return;
  try{
    if(sonoroStarted&&sonoroToneAvailable()){
      const T=sonoroPlaying?kobXfadeSec():.8;   /* [v84] reverb e BPM acompanham o crossfade */
      if(sonoroReverb&&sonoroReverb.wet) sonoroReverb.wet.rampTo(am[2],T);
      const base=profile?.bpm||120;
      Tone.Transport.bpm.rampTo(Math.round(Math.max(50,Math.min(220,base*KOB_MIXVOICE(arch).rate))),T); /* rate do TTS → BPM */
    }
  }catch(e){}
  const a=document.querySelector('#hd2Holo .ha'); if(a) a.textContent=arch+' · '+am[0]+' · '+am[1]+' · rev '+Math.round(am[2]*100)+'%'+(sonoroPlaying&&sonoroStack.length>1?' · ⧉'+sonoroStack.length:'');
}
/* ===== [v84] SONORO · TOM BASE + CAMADAS + CROSSFADE + ACORDES ======================
   ESTUDO (por que assim, e por que é leve):
   1) TOM BASE FIXO — a tônica sai do tema + 1º arquétipo e NÃO muda mais. Todo arquétipo
      novo só troca o MODO sobre a mesma tônica (empréstimo modal paralelo). Um pedal de saw
      grave (tônica+5ª) segura o chão o tempo todo → as trocas "modulam", nunca "pulam".
   2) CROSSFADE POTÊNCIA-IGUAL, NO CLOCK DE ÁUDIO — só a voz LEAD tem 1 instância por
      arquétipo (≤3 vivas: atual + 2 saindo). Fade agendado em Tone.now()/time (sem setTimeout),
      curva sen/cos em 12 segmentos → sem "buraco" de volume no meio. Durante o fade, as
      notas tocam nas DUAS vozes (cada uma no seu modo) = as duas trilhas somando, estilo DJ.
   3) ACORDES POR GRAU + CONDUÇÃO DE VOZES — tríade em qualquer modo (graus 0-2-4, ajustados
      p/ pentatônicas). Progressão por compasso (I-IV-V.. / I-vi-IV-V..) e cada acorde escolhe
      a inversão mais próxima do anterior (mínimo movimento). Na troca de arquétipo o 1º
      compasso usa ACORDE-PIVÔ: só notas comuns aos dois modos.
   4) ARRANJO QUE CRESCE (concatenação) — pilha dos últimos 3 arquétipos:
        1 = lead + pad + pedal
        2 = + contracanto em pluck, tirado do MODO do arquétipo anterior (cor emprestada)
        3 = + pulso de baixo + tétrade no pad
      Sem arquétipo novo por ~8 compassos a pilha "respira" (solta o mais antigo).
   5) CUSTO — reverb/delay/limiter ÚNICOS; pad, saw, baixo, citação e pluck COMPARTILHADOS;
      notas calculadas em Hz no callback (sem parsear string de nota); polifonia limitada;
      voz que saiu é descartada no próximo compasso (reap). Acorde só no início de palavra. */
const KOB_OCTAVE={ATLAS:0,NOVA:0,VITALIS:0,PULSE:-1,ARTEMIS:-1,SERENA:0,KAOS:-2,GENUS:-1,LUMINE:0,SOLUS:-1,RHEA:0,AION:-1,KODUX:-2,BLLUE:-1,JESUS:0,KOBLLUX:0};
/* graus (passos dentro da escala, não semitons) — pentatônicas/hexa ajustadas p/ formar tríade */
const KOB_CHORD_STEPS={ionian:[0,2,4],dorian:[0,2,4],phrygian:[0,2,4],lydian:[0,2,4],mixolydian:[0,2,4],aeolian:[0,2,4],locrian:[0,2,4],harmMinor:[0,2,4],pentMaj:[0,2,3],pentMin:[0,1,3],wholetone:[0,2,4],blues:[0,1,4],hirajoshi:[0,2,3]};
const KOB_BRIGHT={ionian:1,lydian:1,mixolydian:1,pentMaj:1,wholetone:1};
const KOB_PROG={bright:[0,3,4,3],dark:[0,5,3,4]};   /* grau-raiz do acorde por compasso */
const KOB_BAR_STEPS=16, KOB_BEAT_STEPS=4;           /* 1 passo = 16n */
const KOB_XFADE_BARS=2;                             /* crossfade = 2 compassos (≈4s @130bpm) */
const KOB_MAX_LAYERS=3, KOB_DECAY_BARS=8;
const kobMtof=m=>440*Math.pow(2,(m-69)/12);
const kobMod=(a,n)=>((a%n)+n)%n;
function kobXfadeSec(){ try{ return Math.max(1.5,Math.min(6,Tone.Time(KOB_XFADE_BARS+'m').toSeconds())); }catch(e){ return 4; } }

/* ---- modo / graus ---- */
function kobThemeMode(){
  if(sonoroModes.__theme) return sonoroModes.__theme;
  const base=sonoroBase||SONORO_SCALES.melancolia, r=Tone.Frequency(base[0]).toMidi();
  const set=new Set(base.map(n=>kobMod(Tone.Frequency(n).toMidi()-r,12)));
  return (sonoroModes.__theme={name:'theme',iv:Array.from(set).sort((a,b)=>a-b)});
}
function kobModeOf(arch){
  const am=KOB_ARCH_MUSIC[arch];
  if(am&&sonoroTrack&&KOB_MODES[am[0]]) return sonoroModes[arch]||(sonoroModes[arch]={name:am[0],iv:KOB_MODES[am[0]]});
  return kobThemeMode();
}
function kobChordSteps(m){ const n=m.iv.length; return KOB_CHORD_STEPS[m.name]||(n>=7?[0,2,4]:n===5?[0,2,3]:[0,1,4]); }
function kobQuoteSteps(m){ const n=m.iv.length, s=kobChordSteps(m); return n>=7?[0,2,4,6]:s.concat([n+s[0]]); }
function kobDeg(m,d){ const n=m.iv.length; return sonoroTonic+12*Math.floor(d/n)+m.iv[kobMod(d,n)]; }
function kobFold(m,lo){ return lo+kobMod(m-lo,12); }
function kobLeadMidis(arch,ev,dense){
  const m=kobModeOf(arch), n=m.iv.length, d=ev.ai%(2*n+1);
  const oc=Math.max(KOB_OCTAVE[arch]||0,-1)*12+(ev.isUppercase?12:0);   /* lead desce no máx. 1 oitava; grave fundo fica p/ pedal/baixo */
  const steps=!ev.chord?[0]:dense?kobQuoteSteps(m):kobChordSteps(m);
  return steps.map(s=>{ let x=kobDeg(m,d+s)+oc; while(x>sonoroTonic+31) x-=12; return x; });
}

/* ---- condução de vozes: inversão mais próxima do acorde anterior ---- */
function kobVL(prev,pcs,lo,hi){
  const near=(pc,ref)=>{ let m=pc+12*Math.round((ref-pc)/12); while(m<lo) m+=12; while(m>hi) m-=12; return m; };
  const out=[], mid=(lo+hi)/2;
  if(!prev||!prev.length){ pcs.forEach((pc,i)=>out.push(near(pc,mid-6+i*4))); }
  else{
    const free=pcs.slice();
    prev.forEach(p=>{ if(!free.length) return; let bi=0,bd=99; free.forEach((pc,i)=>{ const d=Math.abs(near(pc,p)-p); if(d<bd){bd=d;bi=i;} }); out.push(near(free[bi],p)); free.splice(bi,1); });
    free.forEach(pc=>out.push(near(pc,mid)));
  }
  return Array.from(new Set(out)).sort((a,b)=>a-b);
}
/* acorde-pivô: 1º grau cujo acorde (no modo novo) só usa notas que também existem no modo antigo */
function kobPivotDeg(a,b){
  if(!a||!b) return 0;
  const A=new Set(a.iv.map(x=>x%12)), n=b.iv.length, st=kobChordSteps(b);
  const cand=[0,4%n,3%n,5%n,1%n,2%n,6%n];
  for(let i=0;i<cand.length;i++){ const d=cand[i]; if(st.every(s=>A.has(b.iv[kobMod(d+s,n)]%12))) return d; }
  return 0;
}

/* ---- fade potência-igual agendado no clock de áudio ---- */
function kobFade(param,t,dur,to){
  let from=0; try{ from=param.getValueAtTime(t); }catch(e){ from=param.value; }
  from=Math.max(0,Math.min(1,+from||0));
  try{ param.cancelScheduledValues(t); }catch(e){}
  param.setValueAtTime(from,t);
  if(dur<=0.01||from===to){ param.setValueAtTime(to,t); return; }
  const N=12, up=to>from;
  for(let i=1;i<=N;i++){ const x=i/N, w=up?Math.sin(x*Math.PI/2):1-Math.cos(x*Math.PI/2); param.linearRampToValueAtTime(from+(to-from)*w,t+dur*x); }
}

/* ---- vozes LEAD (1 por arquétipo; respeita o timbre escolhido) ---- */
function kobBuildVoice(arch,kind){
  const am=KOB_ARCH_MUSIC[arch]||['ionian','triangle',.5], wave=am[1];
  const gain=new Tone.Gain(0).connect(sonoroDelay);
  let synth;
  if(kind==='pluck'){
    const pk=[0,1,2,3].map(()=>{ return makePluck(-8,gain); }); let pi=0;
    synth={ triggerAttackRelease:(n,d,t)=>{ pk[pi++%4].triggerAttack(Array.isArray(n)?n[0]:n,t); }, releaseAll(){}, dispose(){ pk.forEach(p=>{ try{p.dispose()}catch(e){} }); } };
  }else{
    if(kind==='marimba'){ synth=new Tone.PolySynth(Tone.Synth,{oscillator:{type:wave},envelope:{attack:.005,decay:.2,sustain:.01,release:.4}}); synth.volume.value=-4; }
    else if(kind==='synthwave'){ synth=new Tone.PolySynth(Tone.AMSynth,{harmonicity:2.5,oscillator:{type:wave},envelope:{attack:.03,decay:.2,sustain:.4,release:.8}}); synth.volume.value=-10; }
    else if(kind==='ambient'){ synth=new Tone.PolySynth(Tone.DuoSynth,{vibratoAmount:.5,vibratoRate:5,harmonicity:1.5,voice0:{oscillator:{type:'sine'}},voice1:{oscillator:{type:'triangle'}}}); synth.volume.value=-12; }
    else{ synth=new Tone.PolySynth(Tone.Synth,{oscillator:{type:wave},envelope:{attack:.02,decay:.3,sustain:.2,release:1.2}}); synth.volume.value=-6; }
    try{ synth.maxPolyphony=12; }catch(e){}
    synth.connect(gain);
  }
  return {arch,gain,synth};
}
function swapLeadTimbre(kind){
  if(!current||!sonoroLead||kind===sonoroKind)return;
  const old=Object.values(sonoroVoices), next=kobBuildVoice(sonoroLead,kind);
  const time=Tone.now();
  sonoroKind=kind;sonoroVoices={[sonoroLead]:next};sonoroFading=[];
  kobFade(next.gain.gain,time,.13,1);
  for(const voice of old)kobFade(voice.gain.gain,time,.13,0);
  setTimeout(()=>old.forEach(kobKill),500);
  current.profile.synth=profile.synth=kind;
  window.dispatchEvent(new CustomEvent('kob:sonoro-profile',{detail:{...profile}}));
  paint();
}
function kobVoice(arch){ return sonoroVoices[arch]||(sonoroVoices[arch]=kobBuildVoice(arch,sonoroKind)); }
function kobKill(v){ try{ v.synth.releaseAll&&v.synth.releaseAll(); }catch(e){} try{ v.synth.dispose&&v.synth.dispose(); }catch(e){} try{ v.gain.dispose(); }catch(e){} }
function kobPushStack(a){ sonoroStack=sonoroStack.filter(x=>x!==a); sonoroStack.push(a); while(sonoroStack.length>KOB_MAX_LAYERS) sonoroStack.shift(); }

function kobSonoroBegin(theme,synthKey){
  sonoroBase=SONORO_SCALES[theme]||SONORO_SCALES.melancolia;
  sonoroKind=['pluck','softKey','marimba','synthwave','ambient'].indexOf(synthKey)>=0?synthKey:'softKey';
  sonoroTrack=archTrackOn();
  const arch=getArchNow();
  let root=Tone.Frequency(sonoroBase[0]).toMidi();
  if(sonoroTrack&&KOB_ARCH_MUSIC[arch]){ const v=KOB_MIXVOICE(arch); root+=Math.max(-5,Math.min(5,Math.round(6*Math.log2(v.pitch||1)))); }
  sonoroTonic=root;                       /* ← TOM BASE: fixo até o fim do texto */
  sonoroModes={}; sonoroVoices={}; sonoroFading=[]; sonoroStack=[arch]; sonoroLead=arch;
  sonoroPrevChord=null; sonoroPivot=false; sonoroPivotFrom=null; sonoroBarN=0; sonoroEnterBar=0; sonoroChordRoot=0;
  const v=kobVoice(arch); v.gain.gain.cancelScheduledValues(0); v.gain.gain.value=1;
}
function kobStopVoices(){
  const old=sonoroVoices; sonoroVoices={}; sonoroFading=[]; sonoroLead=null; sonoroStack=[];
  try{ ['pad','sawPad','quote'].forEach(k=>{ sonoroSynths[k]&&sonoroSynths[k].releaseAll&&sonoroSynths[k].releaseAll(); }); }catch(e){}
  Object.keys(old).forEach(k=>{ try{ old[k].gain.gain.cancelScheduledValues(Tone.now()); old[k].gain.gain.rampTo(0,.4); }catch(e){} });
  setTimeout(()=>Object.keys(old).forEach(k=>kobKill(old[k])),1200);
}

/* ---- troca de arquétipo = abre voz nova (fade-in) e manda a antiga sair (fade-out) ---- */
function sonoroEnterArch(arch,time){
  if(!sonoroStarted||!sonoroLead||!KOB_ARCH_MUSIC[arch]||arch===sonoroLead) return;
  const xf=kobXfadeSec(), old=sonoroLead, nv=kobVoice(arch);
  sonoroFading=sonoroFading.filter(f=>f.arch!==arch);
  if(sonoroVoices[old]){ kobFade(sonoroVoices[old].gain.gain,time,xf,0); sonoroFading.push({arch:old,until:time+xf}); }
  while(sonoroFading.length>2){ const f=sonoroFading.shift(), v=sonoroVoices[f.arch]; if(v) kobFade(v.gain.gain,time,.15,0); }
  kobFade(nv.gain.gain,time,xf,1);
  sonoroPivotFrom=kobModeOf(old); sonoroPivot=true;
  sonoroLead=arch; kobPushStack(arch); sonoroEnterBar=sonoroBarN;
}
function kobEnterExternal(arch){   /* clique no símbolo / voz TTS — ignora o eco do próprio texto */
  if(!sonoroPlaying||!sonoroStarted) return;
  if(sonoroTL&&sonoroTL.arch===arch&&performance.now()-sonoroTL.t<700) return;
  sonoroEnterArch(arch,Tone.now()+.05);
}

/* ---- eventos de áudio ---- */
function kobLeadPlay(time,ev){
  const targets=[sonoroLead]; sonoroFading.forEach(f=>{ if(time<f.until) targets.push(f.arch); });   /* durante o fade: 2 trilhas juntas */
  targets.forEach(a=>{ const v=sonoroVoices[a]||(a===sonoroLead&&kobVoice(a)); if(v) v.synth.triggerAttackRelease(kobLeadMidis(a,ev,false).map(kobMtof),ev.duration,time); });
  if(ev.isUppercase&&sonoroKind!=='pluck'&&sonoroSynths.pluck) sonoroSynths.pluck.triggerAttackRelease(kobMtof(kobLeadMidis(sonoroLead,{ai:ev.ai,isUppercase:true,chord:false},false)[0]),'8n',time);
}
function kobBarEvent(time,ev){
  sonoroBarN=ev.bar;
  /* reap: descarta vozes que já saíram */
  sonoroFading=sonoroFading.filter(f=>f.until+.5>time&&f.arch!==sonoroLead);
  Object.keys(sonoroVoices).forEach(a=>{ if(a!==sonoroLead&&!sonoroFading.some(f=>f.arch===a)){ kobKill(sonoroVoices[a]); delete sonoroVoices[a]; } });
  if(sonoroStack.length>1&&sonoroBarN-sonoroEnterBar>=KOB_DECAY_BARS){ sonoroStack.shift(); sonoroEnterBar=sonoroBarN; }   /* arranjo respira */
  const arch=sonoroLead, m=kobModeOf(arch), n=m.iv.length, oc=KOB_OCTAVE[arch]||0;
  const prog=KOB_PROG[KOB_BRIGHT[m.name]?'bright':'dark'];
  let root=prog[ev.bar%prog.length];
  if(sonoroPivot){ root=kobPivotDeg(sonoroPivotFrom,m); sonoroPivot=false; }
  sonoroChordRoot=root;
  const steps=kobChordSteps(m).slice(); if(sonoroStack.length>=3&&n>=7) steps.push(6);   /* tétrade com 3 camadas */
  const cs=oc<=-2?-12:0, pcs=steps.map(s=>kobMod(kobDeg(m,root+s),12));
  sonoroPrevChord=kobVL(sonoroPrevChord,pcs,52+cs,74+cs);
  const dur=Tone.Time('1m').toSeconds()*.98;
  if(sonoroSynths.pad) sonoroSynths.pad.triggerAttackRelease(sonoroPrevChord.map(kobMtof),dur,time);
  const low=kobFold(sonoroTonic,oc<=-1?36:48);                                           /* pedal: tônica + 5ª, sempre */
  if(sonoroSynths.sawPad) sonoroSynths.sawPad.triggerAttackRelease([kobMtof(low),kobMtof(low+7)],dur,time);
}
function kobBeatEvent(time,ev){
  const depth=sonoroStack.length; if(depth<2) return;
  const pos=ev.beat%4, prevA=sonoroStack[sonoroStack.length-2], pm=kobModeOf(prevA), lm=kobModeOf(sonoroLead);
  if(depth>=3||pos%2===0){   /* contracanto: arpejo no modo do arquétipo anterior sobre o acorde atual */
    const st=kobChordSteps(pm);
    if(sonoroSynths.pluck) sonoroSynths.pluck.triggerAttackRelease(kobMtof(kobDeg(pm,sonoroChordRoot+st[pos%st.length])+12),'8n',time);
  }
  if(depth>=3&&pos%2===0&&sonoroSynths.bass) sonoroSynths.bass.triggerAttackRelease(kobMtof(kobFold(kobDeg(lm,sonoroChordRoot),24)),'8n',time);
}
function kobSonoroEvent(time,ev){
  try{
    switch(ev.type){
      case 'arch': sonoroEnterArch(ev.arch,time); break;
      case 'main': kobLeadPlay(time,ev); break;
      case 'quote': sonoroSynths.quote.triggerAttackRelease(kobLeadMidis(sonoroLead,ev,true).map(kobMtof),ev.duration,time); break;
      case 'bass': { const lm=kobModeOf(sonoroLead), d=ev.ch==='!'?2:ev.ch==='?'?4:0; sonoroSynths.bass.triggerAttackRelease(kobMtof(kobFold(kobDeg(lm,d),24)),ev.duration,time); break; }
      case 'bar': kobBarEvent(time,ev); break;
      case 'beat': kobBeatEvent(time,ev); break;
    }
  }catch(e){ console.warn('[sonoro v84]',e); }
}

function parseTextToAudioEvents(text, theme) {
  /* [v84] o evento carrega só o ÍNDICE da letra (ai); a nota é resolvida em tempo real no modo do
     arquétipo vivo (permite troca ao vivo + crossfade). Gera também eventos de compasso/tempo. */
  const events = [];
  const trig = archTriggers(text); let ti = 0;
  let step = 0, inQuote = false, wordStart = true;
  const SD = typeof theme==='number' ? 60/theme/4 : Tone.Time('16n').toSeconds();

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const charLower = char.toLowerCase();
    const isUppercase = char !== charLower && SONORO_ALPHABET.includes(charLower);
    while (ti < trig.length && trig[ti].index <= i) { events.push({ time: step * SD, type: 'arch', arch: trig[ti].arch, index: i }); ti++; }

    if (char === '"' || char === '“' || char === '”' || char === "'") {
      inQuote = !inQuote; wordStart = true;
      events.push({ time: step * SD, char, index: i, type: 'quote-mark' });
      step += 1; continue;
    }
    if (char === ' ' || char === '\n') {
      wordStart = true;
      events.push({ time: step * SD, char, index: i, type: 'space' });
      step += char === '\n' ? 3 : 1; continue;
    }
    if (char === '.' || char === '!' || char === '?') {
      wordStart = true;
      events.push({ time: step * SD, char, index: i, type: 'bass', ch: char, duration: '4n' });
      step += 4; continue;
    }
    if (char === ',' || char === ';') {
      wordStart = true;
      events.push({ time: step * SD, char, index: i, type: 'punct-pause' });
      step += 2; continue;
    }
    const ai = SONORO_ALPHABET.indexOf(charLower);
    if (ai !== -1) {
      events.push({
        time: step * SD, char, index: i,
        type: inQuote ? 'quote' : 'main',
        isUppercase, ai,
        chord: wordStart || isUppercase,          /* acorde só no início de palavra / maiúscula */
        duration: isUppercase ? '8n' : '16n'
      });
      wordStart = false;
      step += isUppercase ? 1.8 : 1.4;
    } else {
      events.push({ time: step * SD, char, index: i, type: 'symbol' });
      step += 1;
    }
  }
  const end = step * SD;
  const beatS = KOB_BEAT_STEPS * SD;
  for (let k = 0, t = 0; t < end; k++, t = k * beatS) {
    if (k % (KOB_BAR_STEPS / KOB_BEAT_STEPS) === 0) events.push({ time: t, type: 'bar', bar: k / (KOB_BAR_STEPS / KOB_BEAT_STEPS) });
    events.push({ time: t, type: 'beat', beat: k });
  }
  events.push({ time: end, type: 'end' });
  const pr = { arch: 0, bar: 1, beat: 2, end: 4 };
  return events.map((e, n) => [e, n]).sort((x, y) => (x[0].time - y[0].time) || ((pr[x[0].type] ?? 3) - (pr[y[0].type] ?? 3)) || (x[1] - y[1])).map(p => p[0]);
}

const SN_LEX = {
  melancolia:['triste','sauda','perd','noite','chuv','sombri','solid','lágrim','lagrim','dor ','vazio','silên','silen','morte','adeus','memór','memor'],
  alegria:['feliz','alegr','sorri','riso','festa','luz','amor','vida','dança','danca','celebr','brilh','esperan','abraç','abrac','cant'],
  misterio:['segred','mistér','mister','sombra','enigm','oculto','oculta','invisív','invisiv','abismo','portal','espelho','símbolo','simbolo','código','codigo'],
  sonho:['sonh','nuvem','céu','ceu','flutu','alma','espírit','espirit','infinit','cosmos','estrela','lua','poesia','voar','onda'],
  oriental:['tao','zen','bambu','templo','montanha','vento','mestre','caminho','medit','haiku','seda'],
  cyberpunk:['cyber','rede','dados','sistema','máquina','maquina','algoritm','digital','neural','servidor','pixel','robô','robo','hacker','matrix','kob','ia ']
};
const snClamp = (v,a,b)=>Math.max(a,Math.min(b,v));
function lexicalProfile(text){
  text = String(text||'');
  const low = text.toLowerCase();
  const words = low.match(/[a-záàãâéêíóôõúçñ]+/g) || [];
  const n = words.length || 1;
  const sents = text.split(/[.!?…]+/).map(s=>s.trim()).filter(Boolean);
  const avgSent = n / (sents.length || 1);
  const avgWord = words.reduce((a,w)=>a+w.length,0) / n;
  const q = (text.match(/\?/g)||[]).length, ex = (text.match(/!/g)||[]).length, com = (text.match(/[,;:]/g)||[]).length;
  const uniq = new Set(words).size / n;
  const density = snClamp((com + sents.length) / n * 3 + (1-uniq) * 0.5, 0, 1);
  const speed = snClamp(1 - (avgSent - 4) / 26, 0, 1);               /* frases curtas = rápido */
  const bpm = Math.round(snClamp(66 + speed*92 + ex*2 + (1-uniq)*10, 60, 200));
  const reverb = Math.round(snClamp(22 + (avgWord-4)*10 + Math.min(30,q*8) + (1-speed)*28, 5, 90));
  const score = {};
  Object.keys(SN_LEX).forEach(k=>{ score[k] = SN_LEX[k].reduce((a,s)=>a + (low.includes(s)?1:0), 0); });
  if (ex >= 2) score.alegria += 2;
  if (q  >= 2) score.misterio += 2;
  if (avgSent > 18) score.sonho += 2;
  let theme = Object.keys(score).sort((a,b)=>score[b]-score[a])[0];
  if (!score[theme]) theme = 'melancolia';
  const synth = theme==='cyberpunk' ? 'synthwave' : (avgSent>16 || theme==='sonho') ? 'ambient' : density>.55 ? 'marimba' : 'softKey';
  return { bpm, reverb, theme, synth, density: Math.round(density*100), words: n, sentences: sents.length };
}
  // Non-cryptographic fingerprint for musical variation, not an integrity hash.
  function fingerprint(text){let n=2166136261;for(const ch of text){n=Math.imul(n^ch.codePointAt(0),16777619);}return n>>>0;}
  function blocksFromHTML(html){
    if(!html)return [];
    const doc=new DOMParser().parseFromString(html,'text/html');
    const root=doc.querySelector('#root')||doc.querySelector('main')||doc.body;
    if(!root)return [];
    root.querySelectorAll('script,style,template,noscript,iframe,nav,button,input,select,textarea,[data-tts-ignore],.copy-hint,.doc-workspace-acc,.root-mini-dots,.soneto-dot-root,.d41-book-tools').forEach(n=>n.remove());
    const semantic='h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,td,th,[data-tts-block],.bq-line';
    const out=[...root.querySelectorAll(semantic)].map(n=>window.KOBBlockTools?.text(n)||'').filter(Boolean);
    return out.length?out:[root.textContent.trim()].filter(Boolean);
  }
  async function sourceFor(tab,frame,data){
    let html=null;
    if(!html && tab.url?.startsWith('data:text/html;charset=utf-8,')){
      try{html=decodeURIComponent(tab.url.slice('data:text/html;charset=utf-8,'.length));}catch{}
    }
    if(!html && frame && C.getActiveTab(frame.closest('.session-window'))?.id===tab.id) html=C.frameBridge?.source(frame);
    let blocks=blocksFromHTML(html);
    if(!blocks.length){
      let raw=tab.originalText;
      if(typeof raw!=='string'&&tab.docId){try{raw=(await C.vault.get(tab.docId))?.text;}catch{}}
      if(typeof raw==='string')blocks=raw.split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean);
    }
    if(!blocks.length)blocks=(Array.isArray(data.blocks)?data.blocks:[data.text]).filter(t=>typeof t==='string'&&t.trim());
    return blocks;
  }

/* Δ65 · host adapter; source score owns its transport part, not the session renderer. */
let current=null, pending=null, serial=0, profile=null, sonoroMaster=null, ownsTransport=false;
let lastSource=null, manualProfile=null;
const C=window.IFSWCore;
function emit(session,playing){
  if(session?.owner&&session.frame) C.frameBridge?.sonetoState?.(session.frame,session.owner.tabId,playing);
  window.dispatchEvent(new CustomEvent('kob:sonoro-state',{detail:{playing,profile:session?.profile,owner:session?.owner}}));
  paint();
}
function cleanupGraph(){
  const master=sonoroMaster, graph=[...Object.values(sonoroSynths),sonoroPadFilter,sonoroDelay,sonoroReverb,sonoroAnalyser,sonoroLimiter,master];
  try{kobStopVoices();}catch(e){}
  try{master?.gain.rampTo(0,.12);}catch(e){}
  setTimeout(()=>{for(const n of graph){try{n?.dispose?.()}catch(e){}}},1400);
  sonoroSynths={};sonoroPadFilter=null;sonoroDelay=null;sonoroReverb=null;sonoroAnalyser=null;sonoroLimiter=null;sonoroMaster=null;sonoroStarted=false;
}
function stop(){
  serial++; pending=null;
  const old=current;current=null;sonoroPlaying=false;
  if(sonoroPart){try{sonoroPart.dispose()}catch(e){}sonoroPart=null;}
  if(ownsTransport&&window.Tone){try{Tone.Transport.stop()}catch(e){}} ownsTransport=false;
  if(sonoroStarted||sonoroMaster)cleanupGraph();
  if(old)emit(old,false);else paint();
}
function endScore(session){
  if(current!==session)return;
  // Music-only runs to its own end; speech can finish independently.
  stop();
  if(window.__d55SonetoOwner===session.owner){window.__sonetoDocPlaying=false;window.__d55SonetoOwner=null;}
}
async function startScore(text,owner,frame,ready,ticket){
  const preparing=performance.now();
  if(!await ready||ticket!==serial)return false;
  const base=lexicalProfile(text);profile={...base,...(manualProfile||{}),title:owner.title,characters:text.length,fingerprint:fingerprint(text).toString(16).padStart(8,'0')};
  if(!initSonoroEngine())return false;
  // Original reverb impulse must be ready before first attack.
  if(sonoroReverb?.ready)await sonoroReverb.ready;
  if(ticket!==serial)return false;
  if(!manualProfile?.synth&&profile.synth==='ambient'&&(performance.now()-preparing>450||text.length>18000))profile.synth='softKey';
  Tone.Transport.bpm.value=profile.bpm;
  const events=parseTextToAudioEvents(text,profile.theme);
  if(!events.some(e=>e.type==='main'||e.type==='quote')){cleanupGraph();return false;}
  const session={owner,frame,profile:{...profile},events:events.length,lastIndex:0,eventCount:0,startedAt:Date.now()};
  current=session;sonoroPlaying=true;
  try { kobSonoroBegin(profile.theme,profile.synth); }
  catch(error){
    if(profile.synth==='softKey')throw error;
    profile.synth=session.profile.synth='softKey';kobSonoroBegin(profile.theme,'softKey');
  }
  let late=0;
  sonoroPart=new Tone.Part((time,ev)=>{
    if(current!==session)return;
    if(ev.type==='end'){Tone.Draw.schedule(()=>endScore(session),time);return;}
    const now=typeof Tone.immediate==='function'?Tone.immediate():null;
    if(now!==null&&now-time>.075){
      if(['main','quote','beat','bass'].includes(ev.type)){
        if(++late>=5&&sonoroKind==='ambient'&&!manualProfile?.synth){
          late=0;queueMicrotask(()=>{if(current===session)try{swapLeadTimbre('softKey');}catch(_){}});
        }
        return;
      }
      time=now+.015;
    }else late=Math.max(0,late-1);
    kobSonoroEvent(time,ev);session.eventCount++;
    if(ev.index!==undefined)session.lastIndex=ev.index;
    if(ev.type==='arch'){
      Tone.Draw.schedule(()=>{if(current!==session)return;sonoroTL={arch:ev.arch,t:performance.now()};archMusicApply(ev.arch);window.dispatchEvent(new CustomEvent('kob:sonoro-arch',{detail:{arch:ev.arch}}));},time);
    }
  },events);
  ownsTransport=Tone.Transport.state!=='started';
  if(ownsTransport){Tone.Transport.position=0;sonoroPart.start(0);Tone.Transport.start('+0.08');}
  else sonoroPart.start(`${Math.ceil(Tone.Transport.ticks)+1}i`);
  lastSource={text,owner};
  window.dispatchEvent(new CustomEvent('kob:sonoro-profile',{detail:profile}));
  emit(session,true);window.toast?.(`Soneto · ${owner.title} · ${profile.bpm} BPM · ${profile.theme}`);
  return true;
}
async function toggle(frame,data={}){
  const win=frame?.closest('.session-window'),tab=win&&C.getActiveTab(win);
  if(!tab)return false;
  const source={sessionId:win.id,tabId:tab.id,title:tab.title||'Documento',url:tab.url};
  const same=o=>o?.sessionId===source.sessionId&&o.tabId===source.tabId&&o.url===source.url;
  if(same(current?.owner)||same(pending)){window.KOBLLUX.stopSpeech();window.toast?.('Soneto parado');return false;}
  const ready=unlock(); // invoked before any asynchronous Vault lookup
  window.KOBLLUX.stopSpeech();pending=source;
  const request=serial;
  try{
    const blocks=await sourceFor(tab,frame,data);
    if(request!==serial)return false;
    if(!win.isConnected||C.getActiveTab(win)?.id!==tab.id||C.getActiveTab(win)?.url!==tab.url){pending=null;return false;}
    const text=blocks.join('\n\n').trim();
    if(!text){pending=null;window.toast?.('Sem texto para o Soneto');return false;}
    // TTS starts first because readRemoteBlocks resets its previous owner.
    if(window.DualTTS?.get()&&window.KOBBus?.clickMode!=='off')window.KOBLLUX.readRemoteBlocks(frame,blocks,0);
    const ticket=serial;pending=source;window.__d55SonetoOwner=source;window.__sonetoDocPlaying=true;
    const ok=await startScore(text,source,frame,ready,ticket);
    if(ticket!==serial)return false;
    pending=null;
    if(!ok){window.__sonetoDocPlaying=false;window.__d55SonetoOwner=null;stop();window.toast?.('Trilha indisponível. Toque no Soneto novamente para liberar áudio.');}
    return ok;
  }catch(e){console.warn('[Soneto Δ65]',e);if(same(pending)||same(current?.owner)){window.__sonetoDocPlaying=false;window.__d55SonetoOwner=null;stop();window.toast?.('Falha no Soneto: '+e.message);}return false;}
}
function validateOwner(){
  const owner=current?.owner||pending;
  if(!owner?.sessionId)return;
  const w=C.getWin(owner.sessionId);
  if(!w||w.dataset.suspended==='true'||!C.getTabData(w).tabs.some(t=>t.id===owner.tabId&&t.url===owner.url))window.KOBLLUX.stopSpeech();
}
function externalArch(){if(!current)return;const a=getArchNow();if(a!==sonoroLead){kobEnterExternal(a);archMusicApply(a);}}
new MutationObserver(externalArch).observe(document.body,{attributes:true,attributeFilter:['data-arch','data-voice-arch']});
window.addEventListener('ifsw:tabs-change',validateOwner);window.addEventListener('session:state-change',validateOwner);
window.addEventListener('kob:arch',externalArch);
window.addEventListener('pagehide',stop);
// Prepare audio directly on the trusted header gesture; iframe clicks also invoke toggle via existing bridge.
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-d55-action="soneto"]'))unlock()},true);
function signal(){if(!current||!sonoroAnalyser)return 0;const a=sonoroAnalyser.getValue();return Math.sqrt(Array.from(a).reduce((n,v)=>n+v*v,0)/a.length);}
function activeSource(){if(!current)return null;const {url,...owner}=current.owner;return {...owner,profile:{...current.profile},events:current.events,position:current.lastIndex,eventCount:current.eventCount,tonic:sonoroTonic,lead:sonoroLead,layers:sonoroStack.slice()};}
async function playActive(){const w=C.state.activeWindow||C.stackWrap.querySelector('.session-window');return toggle(w?.querySelector('.win-frame'));}
function paint(){const el=document.getElementById('d65-sonoro-status');if(!el)return;el.textContent=current?`${current.owner.title} · ${profile.bpm} BPM · ${profile.theme} · ${sonoroLead}`:pending?'Preparando trilha…':'Soneto pronto';const b=document.getElementById('d65-sonoro-play');if(b)b.textContent=current?'Parar Soneto':'Tocar documento ativo';}
function mountCockpit(){
  const panel=document.querySelector('#drawerProfile .cob-settings, #drawerProfile .cob-dialog-body, #drawerProfile .drawer-body')||document.getElementById('drawerProfile');
  if(!panel||document.getElementById('d65-sonoro-panel'))return;
  const sec=document.createElement('details');sec.id='d65-sonoro-panel';sec.setAttribute('data-tts-ignore','');
  sec.innerHTML=`<summary>Soneto · instrumento do texto</summary><div id="d65-sonoro-status" role="status">Soneto pronto</div><div class="d65-controls"><button type="button" id="d65-sonoro-play">Tocar documento ativo</button><button type="button" id="d65-sonoro-auto">Auto léxico</button></div><label>BPM <input id="d65-bpm" type="range" min="60" max="220" value="130"><output id="d65-bpm-value">130</output></label><label>Reverb <input id="d65-reverb" type="range" min="0" max="100" value="40"><output id="d65-reverb-value">40%</output></label><label>Escala <select id="d65-theme">${Object.keys(SONORO_SCALES).map(k=>`<option>${k}</option>`).join('')}</select></label><label>Timbre <select id="d65-synth">${['softKey','pluck','marimba','synthwave','ambient'].map(k=>`<option>${k}</option>`).join('')}</select></label><canvas id="d65-sonoro-wave" width="260" height="48" aria-label="Forma de onda do Soneto"></canvas><small>Timbre, BPM e reverb mudam ao vivo. A escala vale na próxima trilha.</small>`;
  panel.append(sec);
  const $=id=>document.getElementById(id);
  $('d65-sonoro-play').onclick=()=>{
    if(current||pending){stop();window.__d55SonetoOwner=null;window.__sonetoDocPlaying=false;}
    else playActive();
  };
  $('d65-sonoro-auto').onclick=()=>{manualProfile=null;window.toast?.('Soneto · correlação lexical automática na próxima trilha');};
  const set=(key,val)=>{manualProfile={...(manualProfile||{}),[key]:val};if(profile){profile[key]=val;if(current)current.profile[key]=val;}if(current&&key==='bpm')Tone.Transport.bpm.rampTo(val,.25);if(current&&key==='reverb')sonoroReverb.wet.rampTo(val/100,.25);};
  for(const key of ['bpm','reverb'])$(`d65-${key}`).oninput=e=>{$(`d65-${key}-value`).value=e.target.value+(key==='reverb'?'%':'');set(key,Number(e.target.value));};
  $('d65-theme').onchange=e=>{manualProfile={...(manualProfile||{}),theme:e.target.value};};
  $('d65-synth').onchange=e=>{
    const synth=e.target.value;
    manualProfile={...(manualProfile||{}),synth};
    if(current)try{swapLeadTimbre(synth);}catch(_){
      manualProfile.synth='softKey';
      try{swapLeadTimbre('softKey');}catch(_){}
      e.target.value=sonoroKind;
      window.toast?.('Instrumento indisponível; mantendo um timbre básico.');
    }
  };
  window.addEventListener('kob:sonoro-profile',e=>{const p=e.detail;for(const key of ['bpm','reverb','theme','synth'])$(`d65-${key}`).value=p[key];$('d65-bpm-value').value=p.bpm;$('d65-reverb-value').value=p.reverb+'%';});
  let raf=0;function draw(){raf=0;if(!sec.open||document.hidden||!sec.getClientRects().length||!sec.closest('dialog, .cob-dialog')?.getClientRects().length)return;const c=$('d65-sonoro-wave'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.strokeStyle='#81d8d0';ctx.beginPath();const values=sonoroAnalyser&&current?sonoroAnalyser.getValue():new Float32Array(128);for(let i=0;i<values.length;i++){const x=i*c.width/(values.length-1),y=(1-values[i])*c.height/2;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();if(current)raf=requestAnimationFrame(draw);}
  function wake(){if(!raf&&sec.open)raf=requestAnimationFrame(draw);}sec.addEventListener('toggle',wake);window.addEventListener('kob:sonoro-state',wake);document.addEventListener('visibilitychange',wake);
  paint();
}
const api={toggle,stop,unlock,lexicalProfile,parseTextToAudioEvents,isPlaying:()=>!!current,activeSource,playActive,signal};
window.Delta62Soneto=window.Delta65Soneto=api;
const K=window.KOBSonoro=window.KOBSonoro||{};
Object.assign(K,{lexicalProfile,isPlaying:api.isPlaying,stop:()=>window.KOBLLUX.stopSpeech(),playActive,activeSource,
  autoCorrelate:()=>lexicalProfile(window.KOBActive?.text||''),
  getProfile:()=>current?{...current.profile}:null});
function selectedTab(){const w=C.state.activeWindow||C.stackWrap.querySelector('.session-window');return w?C.getActiveTab(w):null;}
window.KOBActive=window.KOBActive||{
  get title(){return selectedTab()?.title||'';},
  get text(){
    const t=selectedTab(); if(!t)return '';
    if(t.url?.startsWith('data:text/html;charset=utf-8,')){
      try{return blocksFromHTML(decodeURIComponent(t.url.slice('data:text/html;charset=utf-8,'.length))).join('\n\n');}catch(e){}
    }
    if(typeof t.originalText==='string')return t.originalText;
    return lastSource?.owner.tabId===t.id?lastSource.text:'';
  }
};
mountCockpit();

})();
