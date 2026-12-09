/* Δ62 · Soneto independente. Perfil léxico, escalas e eventos adaptados do sonoro-js v84 do arquivo Gemini fornecido. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const KOB_BAR_STEPS = 16, KOB_BEAT_STEPS = 4;
  const archNames = ['ATLAS','NOVA','VITALIS','PULSE','ARTEMIS','SERENA','KAOS','GENUS','LUMINE','SOLUS','RHEA','AION','KODUX','BLLUE','JESUS','KOBLLUX'];
  function archTriggers(text) {
    return Array.from(text.matchAll(new RegExp('\\b(' + archNames.join('|') + ')\\b','gi')), m => ({index:m.index,arch:m[1].toUpperCase()}));
  }
const SONORO_SCALES = {
  melancolia: ['A3','B3','C4','D4','E4','F4','G#4','A4','B4','C5','D5','E5','F5','G#5','A5'],
  alegria:    ['C4','D4','E4','G4','A4','C5','D5','E5','G5','A5','C6','D6','E6','G6','A6'],
  misterio:   ['C4','D4','E4','F#4','G#4','A#4','C5','D5','E5','F#5','G#5','A#5','C6','D6','E6'],
  sonho:      ['F3','G3','A3','B3','C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5'],
  oriental:   ['A3','A#3','D4','E4','F4','A4','A#4','D5','E5','F5','A5'],
  cyberpunk:  ['E3','F3','G#3','A3','B3','C4','D4','E4','F4','G#4','A4','B4','C5','D5','E5']
};

const SONORO_ALPHABET = 'abcdefghijklmnopqrstuvwxyzáàãâéêíóôõúçñ';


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

function parseTextToAudioEvents(text, bpm) {
  /* [v84] o evento carrega só o ÍNDICE da letra (ai); a nota é resolvida em tempo real no modo do
     arquétipo vivo (permite troca ao vivo + crossfade). Gera também eventos de compasso/tempo. */
  const events = [];
  const trig = archTriggers(text); let ti = 0;
  let step = 0, inQuote = false, wordStart = true;
  const SD = 60 / bpm / 4;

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


  let context, current = null, serial = 0;
  function frequency(note) {
    const m = /^([A-G])(#?)(-?\d+)$/.exec(note);
    const midi = (Number(m[3])+1)*12 + ({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]) + (m[2] ? 1 : 0);
    return 440 * Math.pow(2,(midi-69)/12);
  }
  function unlock() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return Promise.resolve(false);
      context ||= new Audio();
      return context.resume().then(() => context.state === 'running', () => false);
    } catch { return Promise.resolve(false); }
  }
  function emit(session, playing) {
    window.dispatchEvent(new CustomEvent('kob:sonoro-state',{detail:{playing,profile:session?.profile,owner:session?.owner}}));
    if(session?.owner) C.frameBridge?.sonetoState?.(session.frame,session.owner.tabId,playing);
  }
  function stop() {
    serial++;
    const session = current;
    current = null;
    if (!session) return;
    clearInterval(session.timer);
    try {
      session.output.gain.cancelScheduledValues(context.currentTime);
      session.output.gain.setTargetAtTime(0, context.currentTime, .035);
      for (const node of session.nodes) { try { node.stop(context.currentTime+.14); } catch {} }
      setTimeout(() => { try {session.output.disconnect();session.delay.disconnect();session.feedback.disconnect();session.wet.disconnect();} catch {} }, 220);
    } catch {}
    emit(session,false);
  }
  function note(session, hz, when, duration, volume, wave='sine') {
    const osc=context.createOscillator(), env=context.createGain();
    osc.type=wave;osc.frequency.value=hz;
    env.gain.setValueAtTime(.0001,when);
    env.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),when+.025);
    env.gain.exponentialRampToValueAtTime(.0001,when+duration+.12);
    osc.connect(env);env.connect(session.output);
    session.nodes.add(osc);
    osc.onended=()=>{session.nodes.delete(osc);osc.disconnect();env.disconnect();};
    osc.start(when);osc.stop(when+duration+.15);
  }
  function tick(session) {
    if (current !== session || context.state !== 'running') return;
    // Reschedule after a throttled browser tab, rather than playing a backlog all at once.
    if (session.next < context.currentTime-.2) session.next=context.currentTime+.03;
    const horizon=context.currentTime+.30;
    let guard=0;
    while (session.next < horizon && guard++<128) {
      const event=session.events[session.index], when=Math.max(context.currentTime+.008,session.next);
      const base=session.scale, step=60/session.profile.bpm/4;
      if(event.type==='main'||event.type==='quote') {
        const idx=event.ai%base.length;
        const hz=frequency(base[idx])*(event.isUppercase?2:1);
        note(session,hz,when,event.isUppercase?step*2:step,.055,event.type==='quote'?'triangle':session.profile.synth==='synthwave'?'triangle':'sine');
        if(event.chord) note(session,frequency(base[(idx+2)%base.length]),when,step*2,.018,'sine');
      } else if(event.type==='bass') note(session,frequency(base[0])/2,when,step*4,.06,'sine');
      else if(event.type==='bar') {
        note(session,frequency(base[0])/2,when,step*12,.018,'triangle');
        note(session,frequency(base[2]),when,step*12,.012,'sine');
        note(session,frequency(base[4]),when,step*12,.012,'sine');
      }
      const nextIndex=session.index+1;
      const next=session.events[nextIndex];
      if(!next){session.index=0;session.next+=Math.max(step*2, .15);}
      else {session.index=nextIndex;session.next+=Math.max(0,next.time-event.time);}
    }
  }
  async function start(text, owner, frame) {
    stop();
    const ticket=serial;
    const ok=await unlock();
    if(ticket!==serial)return false;
    if(!ok){window.toast?.('Soneto: áudio bloqueado pelo navegador. Toque novamente.');return false;}
    // The existing reading queue owns playback; never start a score after the queue has ended.
    if(!window.__sonetoDocPlaying || window.__d55SonetoOwner!==owner)return false;
    const profile=lexicalProfile(text);
    const events=parseTextToAudioEvents(text,profile.bpm);
    if(!events.some(e=>e.type==='main'||e.type==='quote'))return false;
    const output=context.createGain(), delay=context.createDelay(1), feedback=context.createGain(),wet=context.createGain();
    output.gain.value=.32;delay.delayTime.value=60/profile.bpm/2;feedback.gain.value=.19;wet.gain.value=profile.reverb/400;
    output.connect(context.destination);output.connect(delay);delay.connect(feedback);feedback.connect(delay);delay.connect(wet);wet.connect(context.destination);
    const session={profile,owner,frame,output,delay,feedback,wet,events,scale:SONORO_SCALES[profile.theme],nodes:new Set(),index:0,next:context.currentTime+.035,timer:0};
    current=session;tick(session);session.timer=setInterval(()=>tick(session),80);emit(session,true);
    window.toast?.(`Soneto · ${profile.bpm} BPM · ${profile.theme}`);
    return true;
  }
  function toggle(frame,data) {
    const win=frame?.closest('.session-window'),tab=win&&C.getActiveTab(win);
    if(!tab)return;
    const owner=window.__d55SonetoOwner;
    if(window.__sonetoDocPlaying && owner?.sessionId===win.id && owner.tabId===tab.id){window.KOBLLUX.stopSpeech();window.toast?.('Soneto parado');return;}
    const blocks=(Array.isArray(data.blocks)?data.blocks:[data.text]).filter(t=>typeof t==='string'&&t.trim());
    const text=blocks.join('\n\n');
    if(!text){window.toast?.('Sem texto para o Soneto');return;}
    if(!window.DualTTS?.get()){window.toast?.('Ative o TTS primeiro.');return;}
    unlock();
    if(!window.KOBLLUX.readRemoteBlocks(frame,blocks,0)){window.toast?.('Leitura indisponível.');return;}
    const source={sessionId:win.id,tabId:tab.id};
    window.__d55SonetoOwner=source;window.__sonetoDocPlaying=true;
    C.frameBridge?.sonetoState?.(frame,tab.id,true);
    start(text,source,frame).catch(()=>window.toast?.('Trilha indisponível; leitura mantida.'));
  }
  document.addEventListener('pointerdown',e=>{if(e.target.closest?.('[data-d55-action="soneto"]'))unlock();},true);
  window.addEventListener('pagehide',stop);
  window.Delta62Soneto={toggle,stop,unlock,lexicalProfile,parseTextToAudioEvents,isPlaying:()=>!!current};
})();
