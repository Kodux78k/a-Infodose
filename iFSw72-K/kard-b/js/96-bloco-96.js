
/* KARD V31 · single identity pipeline + snap + optional Supabase */
const KARD_CONFIG = {
  supabaseUrl: 'https://rxiwpbftgkwzmppjiivl.supabase.co',
  supabasePublishableKey: '', // public publishable / anon key ONLY
  userHtml: './user.html',
  redirectTo: '', // blank = current Kard URL (without hash or query)
  portalHtml: './index.html' // destino do botão INICIAR
};
window.KardConfig = KARD_CONFIG;

function updateInterface(name) {
  const safe = String(name || 'Convidado');
  const display = safe.trim() || 'Convidado';
  els.lblName.textContent = display;
  if (els.input.value !== display) els.input.value = display;
  els.input.dataset.guest = String(display === 'Convidado');
  const seed = [...display].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const h1 = seed % 360;
  const h2 = (seed * 37) % 360;
  const root = document.documentElement;
  root.style.setProperty('--kob-voice-primary', `hsl(${h1} 90% 60%)`);
  root.style.setProperty('--kob-voice-secondary', `hsl(${h2} 85% 55%)`);
  root.style.setProperty('--arch-color', `hsl(${h1} 90% 60%)`);
  root.style.setProperty('--grad-a', `hsl(${h1} 90% 60%)`);
  root.style.setProperty('--grad-b', `hsl(${h2} 85% 55%)`);
  root.dataset.diName = display;
  root.dataset.arch = display;
  root.dataset.tone = h1 > 180 ? 'warm' : 'cool';
  root.dataset.mode = seed % 2 === 0 ? 'fusion' : 'classic';
  window.DI.state = { name: display, safe: display, seed, h1, h2, tone: root.dataset.tone, mode: root.dataset.mode };
  const activation = window.createAsciiActivation(display);
  els.actPre.textContent = activation.ascii;
  els.actName.textContent = activation.displayName;
  const active = STATE.keys.find(key => key.active);
  els.actBadge.textContent = active ? `key:${active.name}` : `v:${activation.root}`;
  els.actBadge.classList.toggle('vibe-gold', [3,6,9].includes(activation.root));
  els.smallIdent.textContent = active ? active.name : `v:${activation.root}`;
  els.smallText.textContent = active ? `${active.name} [ATIVO]` : `${display} · canal ASCII`;
  for (const [id, size] of [['avatarTarget',64], ['smallMiniAvatar',30], ['actMiniAvatar',36], ['main-orb',32]]) {
    const target = document.getElementById(id);
    if (target.dataset.orbName === display && target.firstElementChild) continue;
    target.innerHTML = window.makeOrbAvatar(display, size);
    target.dataset.orbName = display;
  }
}
window.DI = window.DI || {};
function syncKardName(name) {
  const value = String(name || '').trim() || 'Convidado';
  STATE.user = value;
  userName = value;
  localStorage.setItem('di_userName', value);
  localStorage.setItem('userName', value);
  updateInterface(value);
  saveData();
}
window.DI.syncNameUI = syncKardName;
window.DI.applyRootVars = name => updateInterface(name);
window.DI.makeOrbAvatar = window.makeOrbAvatar;
window.DI.renderOrb = (selector, name, size = 36) => {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = window.makeOrbAvatar(name, size);
};
window.di_overrideSync = syncKardName;
document.addEventListener('di:name:update', e => syncKardName(e.detail?.name));
window.addEventListener('storage', e => {
  if (['di_userName','userName'].includes(e.key) && e.newValue !== STATE.user) {
    STATE.user = e.newValue || 'Convidado';
    userName = STATE.user;
    updateInterface(STATE.user);
  }
});
function commitKardName() {
  const value = els.input.value.trim() || 'Convidado';
  if (value !== STATE.user || localStorage.getItem('di_userName') !== value) {
    syncKardName(value);
  } else {
    els.input.value = value;
    els.input.dataset.guest = String(value === 'Convidado');
  }
}
els.input.addEventListener('focus', () => {
  cancelPreview();
  if (els.input.value === 'Convidado') els.input.select();
});
els.input.addEventListener('input', () => {
  els.input.dataset.guest = String(!els.input.value.trim() || els.input.value.trim() === 'Convidado');
});
els.input.addEventListener('blur', commitKardName);
els.input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); els.input.blur(); }
  if (event.key === 'Escape') { els.input.value = STATE.user || 'Convidado'; els.input.blur(); }
});
STATE.user = userName || 'Convidado';
updateInterface(STATE.user);

// Snap: recolher e restaurar exatamente o modo anterior.
const dockButton = document.getElementById('btn-arch');
const kardStage = document.getElementById('kard-stage');
const kardFooter = document.getElementById('kard-page-end');
dockButton.setAttribute('aria-controls','mainCard');
dockButton.setAttribute('aria-keyshortcuts','Shift+Enter');
dockButton.title = 'Toque: trocar arquétipo. Segure: recolher ou trazer Kard.';
function routeKard(mode) {
  const atPageEnd = mode === 'bottom';
  kardFooter.hidden = !atPageEnd;
  const slot = atPageEnd ? kardFooter : kardStage;
  if (els.card.parentElement !== slot) slot.appendChild(els.card);
}
const clamp = (n,min,max) => Math.min(Math.max(n,min),Math.max(min,max));
let dockReturn = {mode:'card',left:'',top:'',closed:false};
try {
  const previous = JSON.parse(readKardUIState() || '{}').returnState;
  if (previous && ['card','orb','hud','bottom'].includes(previous.mode)) dockReturn = previous;
} catch (_) {}
window.KardSnap = {
  returnState: () => ({...dockReturn}),
  highlight(on) { dockButton.classList.toggle('kard-near',Boolean(on)); },
  clampOrb() {
    if (!state.isOrb) return;
    const r = els.card.getBoundingClientRect();
    const x = parseFloat(els.card.style.left), y = parseFloat(els.card.style.top);
    els.card.style.left = `${clamp(Number.isFinite(x)?x:r.left,8,innerWidth-76)}px`;
    els.card.style.top = `${clamp(Number.isFinite(y)?y:r.top,8,innerHeight-76)}px`;
  }
};
function cancelPreview() {
  clearTimeout(window.kardPreviewTimer);
  window.kardPreviewTimer = null;
}
window.setMode = (mode, initial = false) => {
  if (!['card','orb','hud','bottom','dock'].includes(mode)) return;
  cancelPreview();
  const old = currentKardMode();
  const c = els.card;
  routeKard(mode);
  c.getAnimations().forEach(a => a.cancel());
  c.classList.remove('animating');
  if (mode === 'dock') {
    if (old !== 'dock' && !initial) dockReturn = {mode:old,left:c.style.left,top:c.style.top,closed:c.classList.contains('closed')};
    c.classList.add('kard-docked');
    c.inert = true;
    dockButton.setAttribute('aria-expanded','false');
    dockButton.setAttribute('aria-label','Trocar arquétipo. Segure para restaurar o Kard');
  } else {
    c.classList.remove('kard-docked','orb','hud','kard-bottom','closed','content-visible');
    c.inert = false;
    state.isOrb = mode === 'orb';
    state.isHud = mode === 'hud' || mode === 'bottom';
    state.isBottom = mode === 'bottom';
    c.style.removeProperty('--hud-offset');
    c.style.transition = '';
    c.style.transform = '';
    if (state.isOrb) {
      c.classList.add('orb','closed');
      c.style.transform = 'none';
      if (old !== 'orb' && !initial && old !== 'dock') { c.style.left = ''; c.style.top = ''; }
      if (!c.style.left || !c.style.top) { c.style.left = `${innerWidth/2-34}px`; c.style.top = `${innerHeight/2-34}px`; }
      window.KardSnap.clampOrb();
    } else {
      c.style.left = ''; c.style.top = '';
      if (state.isHud) { c.classList.add('hud','closed'); c.classList.toggle('kard-bottom',state.isBottom); }
      else {
        if (old !== 'card') resetKardPanels();
        c.classList.add('content-visible');
      }
    }
    updateModeButtons(mode);
    dockButton.setAttribute('aria-expanded','true');
    dockButton.setAttribute('aria-label','Trocar arquétipo. Segure para recolher o Kard');
  }
  if (!initial) saveUIState();
};
function toggleKardDock() {
  if (currentKardMode() !== 'dock') { window.setMode('dock'); return; }
  const previous = {...dockReturn};
  if (previous.mode === 'orb') { els.card.style.left = previous.left; els.card.style.top = previous.top; }
  window.setMode(previous.mode);
  if (previous.mode === 'card' && previous.closed) {
    els.card.classList.add('closed'); els.card.classList.remove('content-visible');
    saveUIState();
  }
}
// O clique curto já pertence ao motor de Arquétipos do iFSw.
let kardHoldTimer=null,kardHoldPointer=null,kardHeld=false,kardHoldOrigin=null;
function cancelKardHold() {
  clearTimeout(kardHoldTimer);
  kardHoldTimer=null;
  kardHoldPointer=null;
}
dockButton.addEventListener('pointerdown',event=>{
  if(!event.isPrimary || event.button!==0) return;
  cancelKardHold();
  kardHeld=false;
  kardHoldPointer=event.pointerId;
  kardHoldOrigin={x:event.clientX,y:event.clientY};
  kardHoldTimer=setTimeout(()=>{
    kardHeld=true;
    toggleKardDock();
  },480);
});
dockButton.addEventListener('pointermove',event=>{
  if(kardHoldPointer!==event.pointerId || !kardHoldOrigin) return;
  if(Math.hypot(event.clientX-kardHoldOrigin.x,event.clientY-kardHoldOrigin.y)>10)cancelKardHold();
});
for(const type of ['pointerup','pointercancel','pointerleave','lostpointercapture']) {
  dockButton.addEventListener(type,cancelKardHold);
}
dockButton.addEventListener('contextmenu',event=>event.preventDefault());
dockButton.addEventListener('click',event=>{
  if(!kardHeld) return;
  kardHeld=false;
  event.preventDefault();
  event.stopImmediatePropagation();
},true);
dockButton.addEventListener('keydown',event=>{
  if(event.key!=='Enter' || !event.shiftKey) return;
  event.preventDefault();
  kardHeld=false;
  toggleKardDock();
});
window.addEventListener('resize', () => window.KardSnap.clampOrb());
els.header.addEventListener('pointerdown', cancelPreview);
// Reset only layout; credentials and account remain intact.
document.getElementById('kardResetBtn').addEventListener('click', () => {
  cancelPreview();
  resetKardUIState();
  localStorage.removeItem(FIRST_PREVIEW_KEY);
  const url = new URL(KARD_CONFIG.userHtml, location.href);
  if (['http:','https:','file:'].includes(url.protocol)) location.assign(url.href);
});


// Crystal · registro local; nunca envia automaticamente à rede.
(function initAuthorizeCrystal() {
  const key = 'di_crystal_last';
  const input = document.getElementById('kardMessageInput');
  const form = document.getElementById('crystalForm');
  const send = document.getElementById('crystalSend');
  const details = document.getElementById('crystalLast');
  const output = document.getElementById('crystalText');
  let last = null;
  function render(record) {
    if (!record || typeof record.text !== 'string') return;
    last = record;
    output.textContent = record.text;
    details.hidden = false;
  }
  try { render(JSON.parse(localStorage.getItem(key) || 'null')); } catch (_) {}
  function submit(text) {
    const value = String(text ?? '').trim().slice(0, 12000);
    if (!value) return null;
    commitKardName();
    const record = { text: value, user: STATE.user, createdAt: new Date().toISOString() };
    let saved = false;
    try { localStorage.setItem(key, JSON.stringify(record)); saved = true; } catch (_) {}
    render(record);
    window.dispatchEvent(new CustomEvent('di:message:crystallized', { detail: { ...record } }));
    showToaster(saved ? 'Mensagem cristalizada neste aparelho.' : 'Mensagem cristalizada nesta sessão.', 'success');
    return { ...record };
  }
  window.KardCrystal = { submit, last: () => last ? { ...last } : null };
  input.addEventListener('focus', cancelPreview);
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (submit(input.value)) { input.value = ''; send.disabled = true; }
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  document.getElementById('crystalEdit').addEventListener('click', () => {
    if (!last) return;
    input.value = last.text;
    send.disabled = false;
    input.focus();
  });
  document.getElementById('crystalCopy').addEventListener('click', async () => {
    if (!last) return;
    try { await navigator.clipboard.writeText(last.text); showToaster('Mensagem copiada.', 'success'); }
    catch (_) { showToaster('Não foi possível copiar. Selecione o texto.', 'error'); }
  });
})();

// Iniciar · navegação para o portal existente, sem criar uma sessão fictícia.
function goToIndex() {
  commitKardName();
  const target = document.body.dataset.portalTarget || KARD_CONFIG.portalHtml;
  try {
    const url = new URL(target, location.href);
    if (!['http:', 'https:', 'file:'].includes(url.protocol)) throw new Error('Destino inválido');
    location.assign(url.href);
  } catch (_) { showToaster('Configure o destino em KARD_CONFIG.portalHtml.', 'error'); }
}
window.goToIndex = goToIndex;
for (const id of ['fusionGoBtn', 'fusionGoPreview']) {
  document.getElementById(id).addEventListener('click', goToIndex);
}

// 06 · Portal 07 — usa somente o SDK local e as configurações públicas.
function byId(id) { return document.getElementById(id); }
function updateDeltaHeartbeat(authenticated) {
  byId('heartbeatText').textContent = !navigator.onLine ? 'OFFLINE' : authenticated ? 'AUTH' : 'LOCAL';
}
(function initPortal07AuthBridge() {
// Os IDs abaixo seguem o HTML do Portal 07, sem importar o seu motor de estante.
const auth = {
  form: byId('kblx-form'), email: byId('kb-fin'), password: byId('kblx-vdr-senha'),
  name: byId('kblx-vdr-nome'), submit: byId('kblx-submit'), google: byId('kblx-google'),
  signup: byId('kblx-cadastrar'), recover: byId('kblx-recuperar'), back: byId('kblx-voltar'),
  profile: byId('kblx-conta'), logout: byId('kblx-sair'), message: byId('kblx-status'),
  badge: byId('authBadge')
};
let client = null;
let lastAuthUser = null;
let authMode = 'login';
let authBusy = false;
let authReady = false;
let recoveryPending = new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery';
const authStatus = text => { auth.message.textContent = text; };
const authButtons = [auth.submit, auth.google, auth.signup, auth.recover, auth.back, auth.logout];

// Nunca aceita service_role ou sb_secret. O config.js deve conter apenas dados públicos.
function isPublicSupabaseKey(key) {
  if (typeof key !== 'string') return false;
  if (key.startsWith('sb_publishable_')) return true;
  try {
    const part = key.split('.')[1];
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).role === 'anon';
  } catch (_) { return false; }
}

function resolvePortalConfig() {
  // Alguns scripts clássicos declaram const em vez de propriedades de window.
  const globals = [
    typeof SUPABASE_URL !== 'undefined' ? { url: SUPABASE_URL, anonKey: typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : undefined, publishableKey: typeof SUPABASE_PUBLISHABLE_KEY !== 'undefined' ? SUPABASE_PUBLISHABLE_KEY : undefined } : null,
    typeof SUPABASE_ANON_KEY !== 'undefined' ? { anonKey: SUPABASE_ANON_KEY } : null,
    typeof SUPABASE_PUBLISHABLE_KEY !== 'undefined' ? { publishableKey: SUPABASE_PUBLISHABLE_KEY } : null,
    typeof SUPABASE_KEY !== 'undefined' ? { anonKey: SUPABASE_KEY } : null,
    typeof KBLX_PUBLIC_CONFIG !== 'undefined' ? KBLX_PUBLIC_CONFIG : null,
    typeof KBLX_PORTAL_CONFIG !== 'undefined' ? KBLX_PORTAL_CONFIG : null,
    typeof KBLX_CONFIG !== 'undefined' ? KBLX_CONFIG : null,
    typeof PORTAL_CONFIG !== 'undefined' ? PORTAL_CONFIG : null,
    typeof SUPABASE_CONFIG !== 'undefined' ? SUPABASE_CONFIG : null,
    typeof CONFIG !== 'undefined' ? CONFIG : null,
    typeof config !== 'undefined' ? config : null
  ];
  const configs = [KARD_CONFIG, ...globals, window.VDRP_CONFIG, window.KBLX_PUBLIC_CONFIG, window.KBLX_PORTAL_CONFIG, window.KBLX_CONFIG, window.PORTAL_CONFIG, window.SUPABASE_CONFIG, window.CONFIG, window.config];
  let key = '';
  const fields = ['supabasePublishableKey','supabaseAnonKey','supabaseKey','publishableKey','anonKey',
    'SUPABASE_PUBLISHABLE_KEY','SUPABASE_ANON_KEY','SUPABASE_KEY','supabase_publishable_key','supabase_anon_key',
    'publishable_key','anon_key','anon','key'];
  const urls = ['supabaseUrl','SUPABASE_URL','supabase_url','url','projectUrl'];
  const staging = window.VDRP_CONFIG?.sonetoFullStagingUrl;
  const expected = typeof staging === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(staging)
    ? staging.replace(/\/$/, '') : KARD_CONFIG.supabaseUrl.replace(/\/$/, '');
  for (const object of configs) {
    if (isPublicSupabaseKey(object)) { key ||= object; continue; }
    if (!object || typeof object !== 'object') continue;
    for (const entry of [object, object.supabase, object.auth, object.config]) {
      if (!entry || typeof entry !== 'object') continue;
      const url = urls.map(name => entry[name]).find(value => typeof value === 'string' && value.includes('.supabase.co'));
      if (url && url.replace(/\/$/, '') !== expected) continue;
      key ||= fields.map(name => entry[name]).find(isPublicSupabaseKey) || '';
    }
  }
  return { url: expected, key };
}

function refreshAuthButtons() {
  authButtons.forEach(button => { button.disabled = !authReady || authBusy; });
}
function setAuthMode(mode) {
  authMode = mode;
  auth.form.hidden = false;
  auth.profile.hidden = true;
  const signup = mode === 'signup', reset = mode === 'recover', change = mode === 'change';
  byId('kblx-rotulo-nome').hidden = !signup;
  byId('kblx-rotulo-email').hidden = change;
  byId('kblx-rotulo-senha').hidden = reset;
  auth.name.required = signup;
  auth.email.required = !change;
  auth.password.required = !reset;
  auth.password.autocomplete = signup || change ? 'new-password' : 'current-password';
  auth.password.minLength = signup || change ? 6 : 0;
  auth.password.value = '';
  auth.submit.textContent = signup ? 'Criar conta' : reset ? 'Enviar recuperação' : change ? 'Salvar nova senha' : 'Entrar';
  byId('kblx-google-wrap').hidden = mode !== 'login';
  byId('kblx-ou').hidden = mode !== 'login';
  auth.signup.hidden = mode !== 'login';
  auth.recover.hidden = mode !== 'login';
  auth.back.hidden = mode === 'login' || change;
  refreshAuthButtons();
}
/* Full · apenas a conta e o áudio de boas-vindas. TTS e identidade local não dependem da API. */
const sonetoWelcome = (() => {
  const scope = 'infodose:soneto-v2:';
  const feature = document.createElement('div');
  feature.className = 'kard-full-welcome';
  const status = document.createElement('p');
  status.id = 'kblx-soneto-status';
  status.setAttribute('role','status');
  const action = document.createElement('button');
  action.type = 'button';
  action.id = 'kblx-soneto-full';
  action.className = 'auth-button';
  action.textContent = 'Ouvir meu Soneto';
  const label = document.createElement('label');
  label.textContent = 'Nome pro Soneto';
  const name = document.createElement('input');
  name.id = 'kblx-soneto-name';
  name.autocomplete = 'nickname';
  name.maxLength = 70;
  label.append(name);
  const save = document.createElement('button');
  save.type = 'button';
  save.className = 'auth-button';
  save.textContent = 'Salvar nome e tocar';
  feature.append(status, label, save, action);
  auth.profile.append(feature);

  const enabled = () => window.VDRP_CONFIG?.sonetoFullEnabled === true;
  const messages = {
    full_expired:'O período Full terminou. O Kard local continua disponível.',
    full_unavailable:'O Full ainda não foi liberado pra esta conta.',
    confirm_email:'Confirme seu e-mail para liberar o Full.',
    confirmation_required:'O Full só abre com a confirmação de e-mail habilitada no servidor.',
    login_required:'Entre de novo para usar o Full.',
    try_later:'O limite de geração de Sonetos de hoje foi atingido.'
  };
  let userId, epoch=0, until=0, audio, audioUrl, stopTimer, request, checkedAt=0, checkSerial=0;
  let saving=false;
  function read(k) { try { return localStorage.getItem(scope+k); } catch { return null; } }
  function write(k,v) { try { localStorage.setItem(scope+k,String(v)); } catch {} }
  function clearAudio() {
    clearTimeout(stopTimer);
    audio?.pause();
    if(audioUrl) URL.revokeObjectURL(audioUrl);
    audio=audioUrl=null;
  }
  function controls(active) {
    label.hidden=save.hidden=action.hidden=!active;
    save.disabled=action.disabled=saving || Boolean(request);
  }
  function showExpiry() {
    const date=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(until);
    return 'Full ativo até '+date+'.';
  }
  function markSignup(id) { if(enabled() && id) write('pending:'+id, Date.now()); }

  async function invoke(kind, signal) {
    const {data,error,response}=await client.functions.invoke('soneto-full',{body:{kind},signal});
    let code;
    if(error) {
      try { code=(await error.context?.json())?.code; } catch {}
      throw new Error(code || 'unavailable');
    }
    return {data,response};
  }
  function displayError(e) {
    if(['full_expired','full_unavailable','confirm_email','confirmation_required','login_required'].includes(e.message)){
      until=0; clearAudio(); controls(false);
    }
    status.textContent=messages[e.message] || 'Não consegui acessar o Full agora. Volte à página para conferir de novo.';
  }
  async function play(expected=epoch) {
    if(expected!==epoch || !userId || until<=Date.now() || request) return;
    if(audio){
      // Só a tentativa automática bloqueada pelo navegador reutiliza o WAV.
      try { await audio.play(); } catch { return; }
      if(expected!==epoch) return;
      write('played:'+userId,'1');
      write('pending:'+userId,'0');
      status.textContent='Seu Soneto está tocando. '+showExpiry();
      return;
    }
    const controller=new AbortController();
    request=controller;
    controls(true);
    status.textContent='Preparando seu Soneto…';
    try {
      const {data,response}=await invoke('welcome',controller.signal);
      if(expected!==epoch || controller.signal.aborted) return;
      if(!(data instanceof Blob) || data.size<45) throw new Error('unavailable');
      const expires=Date.parse(response?.headers?.get('X-Full-Expires-At') || '');
      if(Number.isFinite(expires)) until=expires;
      if(until<=Date.now()) throw new Error('full_expired');
      audioUrl=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
      audio=new Audio(audioUrl);
      stopTimer=setTimeout(()=>{clearAudio(); if(until<=Date.now()) displayError(new Error('full_expired'));},Math.min(60_000,until-Date.now()));
      audio.addEventListener('ended',()=>{clearAudio(); action.textContent='Tocar de novo';},{once:true});
      await playReady(expected);
    } catch(e) {
      if (expected===epoch && !controller.signal.aborted) displayError(e);
    } finally {
      if(request===controller){request=null;controls(until>Date.now());}
    }
  }
  async function playReady(expected) {
    try {
      await audio.play();
      if(expected!==epoch) return;
      write('played:'+userId,'1');
      write('pending:'+userId,'0');
      status.textContent='Seu Soneto está tocando. '+showExpiry();
    } catch {
      if(expected===epoch) status.textContent='Toque em Ouvir meu Soneto para liberar o áudio. '+showExpiry();
    }
  }
  async function check(auto=true) {
    const expected=epoch, serial=++checkSerial;
    try {
      const {data}=await invoke('status');
      if(expected!==epoch || serial!==checkSerial) return;
      until=Date.parse(data?.expiresAt || '');
      if(data?.code!=='full_active' || !(until>Date.now())) throw new Error('full_expired');
      status.textContent=showExpiry(); controls(true);
      const pending=Number(read('pending:'+userId));
      if(auto && pending>0 && Date.now()-pending<86400000 && read('played:'+userId)!=='1') void play(expected);
    } catch(e) { if(expected===epoch && serial===checkSerial) displayError(e); }
  }
  function afterAuth(session) {
    const user=session?.user;
    const id=enabled() ? user?.id : null;
    if(id===userId && Date.now()-checkedAt<1000) return;
    if(id!==userId) {
      ++epoch; request?.abort(); request=null; saving=false;
      clearAudio(); until=0; userId=id;
      name.value=user?.user_metadata?.display_name || user?.user_metadata?.full_name || user?.user_metadata?.name || '';
    }
    checkedAt=Date.now();
    feature.hidden=!id;
    if(!id) return;
    if(!until) controls(false);
    if(!user.email_confirmed_at) {
      until=0; controls(false); status.textContent=messages.confirm_email; return;
    }
    status.textContent=until>Date.now()?showExpiry():'Consultando seu acesso Full…';
    if(user.app_metadata?.provider==='google' && Date.now()-Date.parse(user.created_at)<86400000 &&
       Date.now()>=Date.parse(user.created_at) && !read('played:'+id)) markSignup(id);
    const expected=epoch;
    setTimeout(()=>{if(expected===epoch && !saving) void check();},0);
  }
  addEventListener('focus',()=>{
    if(userId&&!saving&&!request&&Date.now()-checkedAt>1000){
      checkedAt=Date.now(); void check(false);
    }
  });
  action.addEventListener('click',()=>{
    if(until<=Date.now()){void check(false);return;}
    void play();
  });
  save.addEventListener('click', async ()=>{
    const displayName=name.value.trim();
    if(!displayName || saving || !userId || until<=Date.now()) return;
    const expected=epoch;
    saving=true; controls(true);
    status.textContent='Salvando o nome na sua conta…';
    try {
      const {data,error}=await client.auth.updateUser({data:{display_name:displayName}});
      if(expected!==epoch) return;
      if(error || data?.user?.id!==userId) throw error || new Error('login_required');
      byId('kblx-conta-nome').textContent=displayName;
      clearAudio();
      syncKardName(displayName);
      await play(expected);
    } catch(e) { if(expected===epoch) displayError(e); }
    finally { if(expected===epoch){saving=false;controls(until>Date.now());} }
  });
  feature.hidden=true; controls(false);
  return {afterAuth,markSignup};
})();

function renderSession(session) {
  const user = session?.user || null;
  lastAuthUser = user?.id || null;
  auth.badge.textContent = user ? 'CONECTADO' : authReady ? 'AUTH' : 'LOCAL';
  updateDeltaHeartbeat(Boolean(user));
  if (recoveryPending && user) {
    sonetoWelcome.afterAuth(null);
    setAuthMode('change');
    setMode('card');
    document.getElementById('cardBody').scrollTop = 0;
    document.querySelector('.kard-auth').open = true;
    authStatus('Defina sua nova senha.');
    return;
  }
  if (user) {
    auth.form.hidden = true;
    auth.profile.hidden = false;
    byId('kblx-conta-nome').textContent = user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || 'Conta conectada';
    byId('kblx-conta-email').textContent = user.email || '';
    authStatus('Sessão reconhecida pelo Supabase.');
    auth.password.value = '';
  } else {
    setAuthMode('login');
    authStatus(authReady ? 'Entre com e-mail e senha ou Google.' : 'Conexão local · aguardando configuração.');
  }
  sonetoWelcome.afterAuth(session);
  window.dispatchEvent(new CustomEvent('di:auth:changed', { detail: { authenticated: Boolean(user), userId: lastAuthUser } }));
}
function redirectURL() { return KARD_CONFIG.redirectTo || location.origin + location.pathname; }
async function connectPortalAuth() {
  if (client) return client;
  if (!['http:', 'https:'].includes(location.protocol) || !window.isSecureContext) throw new Error('Abra o Kard por HTTPS ou localhost para autenticar.');
  if (!window.supabase?.createClient) throw new Error('SDK ausente: confira vendor/supabase.js na pasta do Portal.');
  const {url, key} = resolvePortalConfig();
  if (!key) throw new Error('Chave pública não reconhecida em config.js. Configure supabasePublishableKey em KARD_CONFIG.');
  client = window.supabase.createClient(url, key, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') recoveryPending = true;
    setTimeout(() => renderSession(session), 0);
  });
  const {data, error} = await client.auth.getSession();
  if (error) { client = null; throw error; }
  authReady = true;
  refreshAuthButtons();
  renderSession(data.session);
  return client;
}
async function authAction(fn) {
  if (authBusy || !authReady || !client) return;
  authBusy = true;
  refreshAuthButtons();
  try { await fn(client); }
  catch (error) { authStatus(error.message || 'Falha de autenticação.'); }
  finally { authBusy = false; refreshAuthButtons(); }
}
auth.signup.addEventListener('click', () => { setAuthMode('signup'); authStatus('Crie sua conta.'); });
auth.recover.addEventListener('click', () => { setAuthMode('recover'); authStatus('Informe o e-mail para recuperar sua senha.'); });
auth.back.addEventListener('click', () => { setAuthMode('login'); authStatus('Entre com e-mail e senha ou Google.'); });
auth.form.addEventListener('submit', event => {
  event.preventDefault();
  const email = auth.email.value.trim(), password = auth.password.value, mode = authMode;
  authAction(async sdk => {
    let result;
    if (mode === 'signup') {
      result = await sdk.auth.signUp({email, password, options: {data: {display_name: auth.name.value.trim(), full_name: auth.name.value.trim()}, emailRedirectTo: redirectURL()}});
      if (!result.error && result.data?.user) sonetoWelcome.markSignup(result.data.user.id);
    } else if (mode === 'recover') {
      result = await sdk.auth.resetPasswordForEmail(email, {redirectTo: redirectURL()});
    } else if (mode === 'change') {
      result = await sdk.auth.updateUser({password});
    } else {
      result = await sdk.auth.signInWithPassword({email, password});
    }
    if (result.error) throw result.error;
    auth.password.value = '';
    if (mode === 'recover') { authStatus('Se a conta existir, confira seu e-mail.'); return; }
    if (mode === 'signup' && !result.data?.session) { setAuthMode('login'); authStatus('Confira seu e-mail para confirmar a conta.'); return; }
    if (mode === 'change') {
      recoveryPending = false;
      const {data, error} = await sdk.auth.getSession();
      if (error) throw error;
      renderSession(data.session);
      authStatus('Senha atualizada.');
    } else if (result.data?.session) renderSession(result.data.session);
  });
});
auth.google.addEventListener('click', () => authAction(async sdk => {
  if (window.self !== window.top) throw new Error('Abra o Kard diretamente no navegador para conectar com Google.');
  const {error} = await sdk.auth.signInWithOAuth({provider: 'google', options: {redirectTo: redirectURL()}});
  if (error) throw error;
}));
auth.logout.addEventListener('click', () => authAction(async sdk => {
  const {error} = await sdk.auth.signOut({scope: 'local'});
  if (error) throw error;
  recoveryPending = false;
  renderSession(null);
}));
window.addEventListener('online', () => updateDeltaHeartbeat(Boolean(lastAuthUser)));
window.addEventListener('offline', () => updateDeltaHeartbeat(Boolean(lastAuthUser)));
refreshAuthButtons();
window.addEventListener('DOMContentLoaded', () => {
  connectPortalAuth().catch(error => {
    authReady = false;
    refreshAuthButtons();
    authStatus(error.message);
  });
}, {once: true});
})();
renderNativeIcons();

