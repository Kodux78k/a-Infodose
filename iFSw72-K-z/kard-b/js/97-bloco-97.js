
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
  const previous = JSON.parse(localStorage.getItem(UI_STATE_KEY) || '{}').returnState;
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
  localStorage.removeItem(UI_STATE_KEY);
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
  const expected = KARD_CONFIG.supabaseUrl.replace(/\/$/, '');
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
/* Soneto Full: dentro do bloco de Auth; não expõe sessão em window ou em eventos. */
const sonetoWelcome = (() => {
  const prefix='infodose:soneto-welcome:v1:';
  const button=document.createElement('button');
  button.type='button';
  button.id='kblx-soneto-full';
  button.className='auth-button';
  button.textContent='Ouvir meu Soneto';
  button.hidden=true;
  button.style.cssText='min-height:44px;padding:6px 14px;margin:8px 0;border-radius:12px;border:1px solid currentColor;';
  const info=document.createElement('p');
  info.id='kblx-soneto-status';
  info.setAttribute('role','status');
  info.setAttribute('aria-live','polite');
  const host=auth.profile;
  if(host) host.append(button,info);

  let waveUrl, audio, account, requestedByGesture=false;
  let requestController;
  const enabled=()=>window.VDRP_CONFIG?.sonetoFullEnabled===true;
  function get(key) {try{return localStorage.getItem(prefix+key);}catch{return null;}}
  function put(key,value) {try{localStorage.setItem(prefix+key,String(value));}catch{}}
  function reset(){
    requestController?.abort();
    requestController=null;
    audio?.pause();
    audio=null;
    if(waveUrl) URL.revokeObjectURL(waveUrl);
    waveUrl=null;
  }
  const errors={
    full_expired:'Seu período Full terminou.',
    full_unavailable:'O piloto ainda não foi liberado pra esta conta.',
    confirm_email:'Confirme o e-mail antes de tocar.',
    login_required:'Conecte a conta de novo pra tocar.',
    try_later:'Limite de Sonetos de hoje atingido.'
  };

  async function play(session,attempt=true) {
    if(!enabled() || !client || !session?.user?.id) return;
    const id=session.user.id;
    const controller=new AbortController();
    if(requestController) return;
    requestController=controller;
    button.disabled=true;
    info.textContent='Preparando seu Soneto…';
    try {
      if(!audio){
        const {data, error}=await client.functions.invoke('soneto-full',{
          body:{kind:'welcome'},signal:controller.signal
        });
        if(controller.signal.aborted || lastAuthUser!==id) return;
        if(error){
          let label;
          try{label=(await error.context?.json())?.code;}catch{}
          info.textContent=errors[label]||'Não consegui buscar o Soneto. Tente novamente.';
          if(label==='full_unavailable'||label==='full_expired') button.hidden=true;
          return;
        }
        if(!(data instanceof Blob) || data.type !== 'application/octet-stream') {
          info.textContent='A resposta não trouxe áudio.'; return;
        }
        waveUrl=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
        audio=new Audio(waveUrl);
        audio.preload='auto';
      }
      if(!attempt) return;
      try {
        await audio.play();
        if(controller.signal.aborted || lastAuthUser!==id) return;
        put('played:'+id,'1');
        put('pending','0');
        info.textContent='Seu Soneto está tocando.';
        button.textContent='Tocar de novo';
      } catch {
        info.textContent='Toque em Ouvir meu Soneto pra liberar o áudio.';
      }
    } catch (_) {
      if(!controller.signal.aborted) info.textContent='Não consegui preparar seu Soneto.';
    } finally {
      if(requestController===controller){requestController=null;button.disabled=false;}
    }
  }
  button.addEventListener('click',async()=>{
    if(audio){
      audio.currentTime=0;
      try{
        await audio.play();
        if(account) put('played:'+account,'1');
        put('pending','0');
        info.textContent='Seu Soneto está tocando.';
        button.textContent='Tocar de novo';
      }catch{info.textContent='O navegador não liberou o áudio.';}
    }else{
      const {data,error}=await client.auth.getSession();
      if(!error) await play(data.session);
    }
  });
  function markSignup(){
    if(enabled()) { requestedByGesture=true; put('pending',Date.now()); }
  }
  function afterAuth(session){
    const id=session?.user?.id;
    if(account!==id) {
      reset();account=id;button.disabled=false;button.textContent='Ouvir meu Soneto';info.textContent='';
    }
    button.hidden=!(enabled()&&id&&session.user?.email_confirmed_at);
    if(button.hidden || get('played:'+id)==='1') return;
    const pending=Number(get('pending'));
    if(!requestedByGesture && !(pending>0 && Date.now()-pending<86400000)) return;
    requestedByGesture=false;
    setTimeout(()=>{
      if(lastAuthUser===id && !audio && get('played:'+id)!=='1') play(session);
    },0);
  }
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
      if (!result.error && result.data?.user) sonetoWelcome.markSignup();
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

