/* Script 1  — source order */

/* =============================================================
   FUSION CORE MONOLITH v1
   ============================================================= */
const byId = (...ids) => ids.map(id => document.getElementById(id)).find(Boolean);

const els = {
  card: byId('mainCard'),
  header: byId('cardHeader'),
  avatarTgt: byId('avatarTarget'),
  input: byId('kardinputUser', 'cardInputUser'),
  lblHello: byId('lblHello'),
  lblName: byId('lblName'),
  clock: byId('clockTime'),
  smallPreview: byId('smallPreview'),
  smallMiniAvatar: byId('smallMiniAvatar'),
  smallText: byId('smallText'),
  smallIdent: byId('smallIdent'),
  actCard: byId('activationCard'),
  actPre: byId('actPre'),
  actName: byId('actName'),
  actMiniAvatar: byId('actMiniAvatar'),
  actBadge: byId('actBadge'),
  btnModeCard: byId('btnModeCard'),
  btnModeOrb: byId('btnModeOrb'),
  btnModeHud: byId('btnModeHud'),
  btnModeDock: byId('btnModeDock'),
  orbMenuTrigger: byId('orbMenuTrigger'),
  hudMenuBtn: byId('hudMenuBtn'),
  snapZone: byId('snap-zone'),
  snapZoneBottom: byId('snap-zone-bottom'),
  keysModal: byId('keysModal'),
  keyList: byId('keyList'),
  keyName: byId('keyNameInput'),
  keyToken: byId('keyTokenInput'),
  addKeyBtn: byId('addKeyBtn'),
  closeKeysBtn: byId('closeKeysBtn'),
  lockVaultBtn: byId('lockVaultBtn'),
  vaultStatusText: byId('vaultStatusText'),
  vaultModal: byId('vaultModal'),
  vaultPass: byId('vaultPassInput'),
  vaultUnlock: byId('vaultUnlockBtn'),
  vaultCancel: byId('vaultCancelBtn'),
  systemCard: byId('systemCard'),
  saveSystemBtn: byId('saveSystemBtn'),
  copyActBtn: byId('copyActBtn'),
  infodoseNameInput: byId('kardinfodoseNameInput', 'infodoseNameInput', 'cardInfodoseNameInput'),
  apiKeyInput: byId('kardapiKeyInput', 'apiKeyInput', 'cardApiKeyInput'),
  modelSelect: byId('kardmodelSelect', 'modelSelect', 'cardModelSelect')
};

/* =============================================================
   CRYPTO
   ============================================================= */
const CRYPTO = {
  algo: { name: 'AES-GCM', length: 256 },
  pbkdf2: { name: 'PBKDF2', hash: 'SHA-256', iterations: 100000 },
  async getKey(password, salt) {
    const enc = new TextEncoder();
    const material = await window.crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return window.crypto.subtle.deriveKey({ ...this.pbkdf2, salt }, material, this.algo, false, ['encrypt', 'decrypt']);
  },
  async encrypt(data, password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await this.getKey(password, salt);
    const encoded = new TextEncoder().encode(JSON.stringify(data));
    const encrypted = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
    return JSON.stringify({ s: Array.from(salt), iv: Array.from(iv), d: Array.from(new Uint8Array(encrypted)) });
  },
  async decrypt(bundleStr, password) {
    try {
      const bundle = JSON.parse(bundleStr);
      const salt = new Uint8Array(bundle.s);
      const iv = new Uint8Array(bundle.iv);
      const data = new Uint8Array(bundle.d);
      const key = await this.getKey(password, salt);
      const decrypted = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
      return JSON.parse(new TextDecoder().decode(decrypted));
    } catch (error) {
      throw new Error('Senha incorreta ou dados corrompidos');
    }
  }
};

/* =============================================================
   STATE / PERSISTENCE
   ============================================================= */
const STORAGE_KEY = 'fusion_os_data_v2';
const UI_STATE_KEY = 'fusion_os_ui_state';
const FIRST_PREVIEW_KEY = 'fusion_orb_smallpreview_shown';

let STATE = { keys: [], user: 'Convidado', isEncrypted: false, encryptedData: null };
let SESSION_PASSWORD = null;
let apiKey = localStorage.getItem('di_apiKey') || '';
let modelName = localStorage.getItem('di_modelName') || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free';
let userName = localStorage.getItem('di_userName') || '';
let infodoseName = localStorage.getItem('di_infodoseName') || '';

function saveUIState() {
  const mode = state.isOrb ? 'orb'
    : state.isHud ? 'hud'
    : state.isDockBottom ? 'dock-bottom'
    : 'card';
  localStorage.setItem(UI_STATE_KEY, JSON.stringify({
    mode,
    left: els.card?.style.left || '',
    top: els.card?.style.top || ''
  }));
}

function loadUIState() {
  const raw = localStorage.getItem(UI_STATE_KEY);
  if (!raw) return;
  try {
    const ui = JSON.parse(raw);
    if (ui.mode === 'orb' || ui.mode === 'hud' || ui.mode === 'dock-bottom') {
      if (els.card) els.card.style.transition = 'none';
      if (ui.mode === 'orb') {
        if (ui.left && els.card) els.card.style.left = ui.left;
        if (ui.top && els.card) els.card.style.top = ui.top;
        setMode('orb', true);
      } else {
        setMode(ui.mode, true);
      }
      setTimeout(() => { if (els.card) els.card.style.transition = ''; }, 200);
    }
  } catch (error) {
    console.error('UI Load Error', error);
  }
}

function saveData() {
  const payload = { keys: STATE.keys, user: STATE.user };
  if (SESSION_PASSWORD) {
    CRYPTO.encrypt(payload, SESSION_PASSWORD)
      .then(enc => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ isEncrypted: true, data: enc }));
        STATE.isEncrypted = true;
        STATE.encryptedData = enc;
        updateSecurityUI();
      })
      .catch(error => console.error('Vault save error:', error));
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ isEncrypted: false, data: payload }));
  }
}

async function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    updateInterface(userName || 'Convidado');
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed.isEncrypted) {
      STATE.isEncrypted = true;
      STATE.encryptedData = parsed.data;
      updateSecurityUI();
    } else {
      STATE.keys = parsed.data?.keys || [];
      STATE.user = parsed.data?.user || 'Convidado';
      const active = STATE.keys.find(key => key.active);
      if (active && active.token) {
        localStorage.setItem('di_apiKey', active.token);
        apiKey = active.token;
      }
      if (STATE.user !== 'Convidado') {
        localStorage.setItem('di_userName', STATE.user);
        userName = STATE.user;
      }
      updateInterface(STATE.user);
      renderKeysList();
    }
  } catch (error) {
    console.error('Data load error:', error);
    showToaster('Erro ao carregar dados.', 'error');
  }
  if (els.apiKeyInput) els.apiKeyInput.value = apiKey;
  if (els.infodoseNameInput) els.infodoseNameInput.value = infodoseName;
  if (els.modelSelect) els.modelSelect.value = modelName;
}

/* =============================================================
   AVATAR ENGINE
   ============================================================= */
function makeOrbAvatar(name = 'DUAL', size = 64) {
  const safe = String(name || 'DUAL').trim() || 'DUAL';
  const seed = [...safe].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const h1 = seed % 360;
  const h2 = (seed * 37) % 360;
  const uid = Math.random().toString(36).slice(2, 7);
  const base = `orb_${seed.toString(36)}_${uid}`;
  const coreId = `${base}_core`;
  const ringId = `${base}_ring`;
  return `
    <div class="dual-orb-wrap"
         style="--orb-size:${size}px;--orb-primary:hsl(${h1},100%,62%);--orb-secondary:hsl(${h2},92%,48%);"
         aria-label="${escapeHtml(safe)}" role="img">
      <svg class="dual-orb-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="${coreId}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="hsl(${h1},100%,66%)" stop-opacity="1"/>
            <stop offset="55%" stop-color="hsl(${h2},92%,46%)" stop-opacity=".9"/>
            <stop offset="100%" stop-color="hsl(${h2},100%,12%)" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${ringId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="hsl(${h1},100%,76%)"/>
            <stop offset="100%" stop-color="hsl(${h2},100%,58%)"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="#05070c"/>
        <circle cx="50" cy="50" r="40" fill="url(#${coreId})" opacity=".28"/>
        <circle cx="50" cy="50" r="38" fill="none" stroke="url(#${ringId})" stroke-width="1"/>
        <circle cx="50" cy="50" r="46" fill="none" stroke="url(#${ringId})" stroke-width="2.5"
                stroke-dasharray="70 20 10 30" stroke-linecap="round" opacity=".86"/>
        <circle cx="50" cy="50" r="8" fill="#ffffff" opacity=".22"/>
        <circle cx="50" cy="50" r="3" fill="#ffffff" opacity=".85"/>
      </svg>
      <div class="dual-orb-shell">
        <div class="dual-orb-halo"></div>
        <div class="dual-orb-core"></div>
      </div>
    </div>
  `;
}
window.makeOrbAvatar = makeOrbAvatar;
window.makeMiniAvatar = name => makeOrbAvatar(name, 24);

/* =============================================================
   ACTIVATION ENGINE
   ============================================================= */
function root369(name) {
  const clean = String(name || '').trim();
  if (!clean) return '--';
  let n = [...clean].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  while (n > 9) n = String(n).split('').reduce((a, b) => a + Number(b), 0);
  return n;
}
function padTo(text, size) {
  text = String(text);
  if (text.length >= size) return text.slice(0, size);
  return text + ' '.repeat(size - text.length);
}
function createAsciiActivation(name) {
  const clean = String(name || '').trim() || 'Convidado';
  const displayName = `${clean}.Dual Infodose`;
  const title = 'CÉREBRO-ORÁCULO — BASE v1';
  const width = 35;
  const top = `+${'-'.repeat(width)}+`;
  const titleLine = `| ${padTo(title, width - 2)} |`;
  const nameLine = `Ativar: ${displayName}`;
  return {
    ascii: [top, titleLine, top, nameLine].join('\n'),
    displayName,
    root: root369(clean),
    title
  };
}
window.updateActivationBlock = function(name) {
  const data = createAsciiActivation(name);
  if (els.actPre) els.actPre.textContent = data.ascii;
  if (els.actBadge) {
    const active = STATE.keys.find(key => key.active);
    els.actBadge.textContent = active ? `key:${active.name}` : `v:${data.root}`;
  }
};

/* =============================================================
   UNIFIED INTERFACE — propaga cores do hash globalmente
   ============================================================= */
function updateInterface(name) {
  const safe = String(name || 'Convidado').trim() || 'Convidado';
  STATE.user = safe;
  userName = safe;
  localStorage.setItem('di_userName', safe);

  if (els.lblName) els.lblName.textContent = safe;
  if (els.input && els.input.value !== safe) els.input.value = safe;
  if (els.actName) els.actName.textContent = safe;

  const activeKey = Array.isArray(STATE.keys) ? STATE.keys.find(key => key.active) : null;
  const keyName = activeKey?.name || '--';
  if (els.smallIdent) els.smallIdent.textContent = keyName;
  if (els.actBadge) els.actBadge.textContent = activeKey ? `key:${keyName}` : 'v:--';

  if (els.smallText) {
    if (activeKey) els.smallText.textContent = `${keyName} [ATIVO]`;
    else if (safe === 'Convidado') els.smallText.textContent = 'Aguardando...';
    else {
      const phrases = ['Foco estável.', 'Ritmo criativo.', 'Percepção sutil.'];
      els.smallText.textContent = `${safe} · ${phrases[safe.length % phrases.length]}`;
    }
  }

  if (els.avatarTgt) els.avatarTgt.innerHTML = makeOrbAvatar(safe, 64);
  if (els.smallMiniAvatar) els.smallMiniAvatar.innerHTML = makeOrbAvatar(safe, 24);
  if (els.actMiniAvatar) els.actMiniAvatar.innerHTML = makeOrbAvatar(safe, 36);

  if (typeof window.updateActivationBlock === 'function') window.updateActivationBlock(safe);

  /* ---- PROPAGAÇÃO DE CORES (hash → CSS global) ---- */
  const seed = [...safe].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const h1 = seed % 360;
  const h2 = (seed * 37) % 360;
  const root = document.documentElement;
  root.style.setProperty('--orb-primary', `hsl(${h1},100%,62%)`);
  root.style.setProperty('--orb-secondary', `hsl(${h2},92%,48%)`);
  root.style.setProperty('--kob-voice-primary', `hsl(${h1} 100% 55%)`);
  root.style.setProperty('--kob-voice-secondary', `hsl(${h2} 90% 45%)`);
  root.dataset.diName = safe;
  root.dataset.arch = safe;
  root.dataset.seed = String(seed);
  root.dataset.hue1 = String(h1);
  root.dataset.hue2 = String(h2);
  document.body.dataset.hue1=String(h1);document.body.dataset.hue2=String(h2);

  window.dispatchEvent(new CustomEvent('di:interface:update', {
    detail: { name: safe, key: activeKey || null, seed, h1, h2 }
  }));
}

/* =============================================================
   SECURITY UI
   ============================================================= */
function updateSecurityUI() {
  if (!els.vaultStatusText || !els.lockVaultBtn) return;
  if (SESSION_PASSWORD) {
    els.vaultStatusText.textContent = 'Cofre Protegido (Destrancado)';
    els.lockVaultBtn.textContent = 'TRANCAR';
  } else if (STATE.isEncrypted) {
    els.vaultStatusText.textContent = 'Cofre Trancado';
    els.lockVaultBtn.textContent = 'REDEFINIR';
  } else {
    els.vaultStatusText.textContent = 'Cofre Aberto (Sem senha)';
    els.lockVaultBtn.textContent = 'CRIAR SENHA';
  }
}

/* =============================================================
   KEYS ENGINE
   ============================================================= */
function renderKeysList() {
  if (!els.keyList) return;
  els.keyList.innerHTML = '';
  if (STATE.keys.length === 0) {
    els.keyList.innerHTML = `<div style="color:var(--fusion-faint);text-align:center;padding:20px">Nenhuma chave armazenada.</div>`;
    return;
  }
  STATE.keys.forEach(key => {
    const div = document.createElement('div');
    div.className = `key-item ${key.active ? 'active-item' : ''}`;
    div.innerHTML = `
      <div class="meta" style="flex:1">
        <div style="font-weight:700;font-size:.9rem">${escapeHtml(key.name)}</div>
      </div>
      <div class="actions">
        ${!key.active
          ? `<button type="button" class="small-btn" data-action="activate-key" data-key-id="${escapeHtml(key.id)}">ATIVAR</button>`
          : `<span style="font-size:.7rem;font-weight:700;color:var(--orb-primary);margin-right:10px">ATIVA</span>`}
        <button type="button" class="small-btn danger" data-action="remove-key" data-key-id="${escapeHtml(key.id)}" aria-label="Remover chave">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
            <path d="M8 4V3c0-1 1-2 2-2h4c1 0 2 1 2 2v1"/>
            <line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>
          </svg>
        </button>
      </div>
    `;
    els.keyList.appendChild(div);
  });
}

function addKey() {
  const name = els.keyName ? els.keyName.value.trim() : '';
  const token = els.keyToken ? els.keyToken.value.trim() : '';
  if (!name) { showToaster('Nome obrigatório', 'error'); return; }
  const newKey = { id: Date.now().toString(36), name, token, active: STATE.keys.length === 0 };
  STATE.keys.push(newKey);
  if (newKey.active && newKey.token) {
    localStorage.setItem('di_apiKey', newKey.token);
    apiKey = newKey.token;
  }
  saveData(); renderKeysList(); updateInterface(STATE.user);
  if (els.keyName) els.keyName.value = '';
  if (els.keyToken) els.keyToken.value = '';
  showToaster('Chave adicionada!', 'success');
}

function removeKey(id) {
  if (!confirm('Remover chave permanentemente?')) return;
  const removed = STATE.keys.find(key => key.id === id);
  STATE.keys = STATE.keys.filter(key => key.id !== id);
  if (removed?.active) { localStorage.removeItem('di_apiKey'); apiKey = ''; }
  saveData(); renderKeysList(); updateInterface(STATE.user);
}

function setActiveKey(id) {
  let activatedToken = null;
  STATE.keys.forEach(key => {
    key.active = key.id === id;
    if (key.active) activatedToken = key.token;
  });
  if (activatedToken) {
    localStorage.setItem('di_apiKey', activatedToken);
    apiKey = activatedToken;
    if (els.apiKeyInput) els.apiKeyInput.value = activatedToken;
    showToaster('Chave sincronizada com o Chat.', 'success');
  } else {
    localStorage.removeItem('di_apiKey');
    apiKey = '';
  }
  saveData(); renderKeysList(); updateInterface(STATE.user);
}
window.removeKey = removeKey;
window.setActiveKey = setActiveKey;

/* =============================================================
   VAULT
   ============================================================= */
function openManager() {
  if (STATE.isEncrypted && !SESSION_PASSWORD) {
    if (els.vaultModal) {
      els.vaultModal.style.display = 'flex';
      els.vaultModal.setAttribute('aria-hidden', 'false');
    }
    els.vaultPass?.focus();
  } else if (els.keysModal) {
    els.keysModal.style.display = 'flex';
    els.keysModal.setAttribute('aria-hidden', 'false');
  }
}
function closeKeysManager() {
  if (els.keysModal) {
    els.keysModal.style.display = 'none';
    els.keysModal.setAttribute('aria-hidden', 'true');
  }
}
function closeVaultModal() {
  if (els.vaultModal) {
    els.vaultModal.style.display = 'none';
    els.vaultModal.setAttribute('aria-hidden', 'true');
  }
}

els.vaultUnlock?.addEventListener('click', async () => {
  const pass = els.vaultPass?.value || '';
  if (!pass) { showToaster('Digite a senha.', 'error'); return; }
  try {
    const decrypted = await CRYPTO.decrypt(STATE.encryptedData, pass);
    SESSION_PASSWORD = pass;
    STATE.keys = decrypted.keys || [];
    STATE.user = decrypted.user || 'Convidado';
    const active = STATE.keys.find(key => key.active);
    if (active && active.token) {
      localStorage.setItem('di_apiKey', active.token);
      apiKey = active.token;
    }
    if (STATE.user) {
      localStorage.setItem('di_userName', STATE.user);
      userName = STATE.user;
    }
    closeVaultModal();
    if (els.keysModal) {
      els.keysModal.style.display = 'flex';
      els.keysModal.setAttribute('aria-hidden', 'false');
    }
    if (els.vaultPass) els.vaultPass.value = '';
    renderKeysList(); updateInterface(STATE.user); updateSecurityUI();
    showToaster('Cofre destrancado.', 'success');
  } catch (error) {
    showToaster('Senha incorreta.', 'error');
  }
});

els.lockVaultBtn?.addEventListener('click', () => {
  if (!SESSION_PASSWORD && !STATE.isEncrypted) {
    const newPass = prompt('Defina uma senha para o Cofre:');
    if (newPass) {
      SESSION_PASSWORD = newPass;
      saveData();
      showToaster('Cofre protegido.', 'success');
    }
  } else if (SESSION_PASSWORD) {
    SESSION_PASSWORD = null;
    closeKeysManager();
    showToaster('Sessão do cofre encerrada.', 'success');
  } else {
    showToaster('Cofre já criptografado. Desbloqueie para redefinir.', 'error');
  }
  updateSecurityUI();
});

els.vaultCancel?.addEventListener('click', closeVaultModal);
els.closeKeysBtn?.addEventListener('click', closeKeysManager);
els.addKeyBtn?.addEventListener('click', addKey);

els.keyList?.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const id = button.dataset.keyId;
  if (button.dataset.action === 'activate-key') setActiveKey(id);
  if (button.dataset.action === 'remove-key') removeKey(id);
});

/* =============================================================
   MODE ENGINE — card | orb | hud | dock-bottom
   ============================================================= */
let state = {
  isOrb: false,
  isHud: false,
  isDockBottom: false,
  isDragging: false,
  timer: null,
  startX: 0,
  startY: 0,
  dragOffsetX: 0,
  dragOffsetY: 0,
  pointerId: null
};
const HUD_SNAP_THRESHOLD = 60;
const DOCK_SNAP_THRESHOLD = 60;
const SWIPE_DOWN_THRESHOLD = 80;
const LONG_PRESS_MS = 350;

function updateModeButtons(mode) {
  [els.btnModeCard, els.btnModeOrb, els.btnModeHud, els.btnModeDock]
    .forEach(button => button?.classList.remove('active-mode'));
  const map = {
    'card': els.btnModeCard,
    'orb': els.btnModeOrb,
    'hud': els.btnModeHud,
    'dock-bottom': els.btnModeDock
  };
  map[mode]?.classList.add('active-mode');
}

function revertToCard() {
  state.isOrb = false;
  state.isHud = false;
  state.isDockBottom = false;
  els.card.style.transition = 'all .5s var(--ease-smooth)';
  els.card.style.left = '';
  els.card.style.top = '';
  els.card.style.width = '';
  els.card.style.height = '';
  els.card.style.transform = '';
  els.card.classList.remove('orb', 'hud', 'dock-bottom', 'closed');
  els.card.dataset.mode = 'card';
  setTimeout(() => els.card.classList.add('content-visible'), 300);
}

function setMode(mode, isInitialLoad = false) {
  if (!els.card) return;
  els.card.style.removeProperty('--hud-drag-y');if(!isInitialLoad)stopSplashRestore();
  updateModeButtons(mode);

  if (mode === 'card') {
    revertToCard();
  } else if (mode === 'orb') {
    state.isOrb = true;
    state.isHud = false;
    state.isDockBottom = false;
    els.card.classList.add('orb', 'closed');
    els.card.classList.remove('hud', 'dock-bottom', 'content-visible');
    els.card.style.transform = 'none';
  } else if (mode === 'hud') {
    state.isHud = true;
    state.isOrb = false;
    state.isDockBottom = false;
    els.card.classList.add('hud', 'closed');
    els.card.classList.remove('orb', 'dock-bottom', 'content-visible');
    els.card.style.top = '';
    els.card.style.left = '';
    els.card.style.transform = '';
  } else if (mode === 'dock-bottom') {
    state.isDockBottom = true;
    state.isHud = false;
    state.isOrb = false;
    els.card.classList.add('dock-bottom', 'closed');
    els.card.classList.remove('orb', 'hud', 'content-visible');
    els.card.style.top = '';
    els.card.style.left = '';
    els.card.style.transform = '';
  }
  els.card.dataset.mode = mode;
  window.SplashEdgeHandle?.syncMode();
  if (!isInitialLoad) saveUIState();
}
window.setMode = setMode;

/* =============================================================
   CARD TOGGLE
   ============================================================= */
function toggleCardState() {
  if (els.card.classList.contains('animating')) return;
  const isClosed = els.card.classList.contains('closed');
  window.SplashFX?.play('bubble');
  els.card.classList.add('animating');
  if (isClosed) {
    els.card.classList.remove('closed');
    els.card.animate(
      [{ transform: 'scale(.95)', opacity: .8 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 400 }
    ).onfinish = () => {
      els.card.classList.remove('animating');
      els.card.classList.add('content-visible');
    };
  } else {
    els.card.classList.remove('content-visible');
    els.card.animate(
      [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(10px)', opacity: 1 }],
      { duration: 200 }
    ).onfinish = () => {
      els.card.classList.add('closed');
      els.card.classList.remove('animating');
    };
  }
}

/* =============================================================
   TRANSMUTE (card → orb)
   ============================================================= */
function transmuteToOrb(event) {
  if (!event || event.clientX === undefined) return;
  const x = event.clientX;
  const y = event.clientY;
  freezeSplash();els.card.style.transition='none';els.card.getAnimations().forEach(a=>a.cancel());
  navigator.vibrate?.(40);
  els.card.classList.add('orb', 'closed');
  els.card.classList.remove('hud', 'dock-bottom', 'content-visible');
  els.card.style.left = `${x - 34}px`;
  els.card.style.top = `${y - 34}px`;
  state.isOrb = true;
  state.isHud = false;
  state.isDockBottom = false;
  state.isDragging = true;
  els.card.dataset.mode = 'orb';
  if (event.pointerId!==undefined) {
    state.pointerId = event.pointerId;
    try { els.card.setPointerCapture(event.pointerId); } catch (_) {}
    const rect = els.card.getBoundingClientRect();
    state.dragOffsetX = x - rect.left;
    state.dragOffsetY = y - rect.top;
  }
  updateModeButtons('orb');
}

/* =============================================================
   GESTURES
   ============================================================= */
let splashDragSoundPlayed=false, splashRestoreTimer=null, splashSuppressClick=false;
let splashEdgeX='',splashEdgeY='';
function splashContact(axis,edge){
 const before=axis==='x'?splashEdgeX:splashEdgeY;
 if(axis==='x')splashEdgeX=edge;else splashEdgeY=edge;
 if(edge&&edge!==before){
   window.SplashFX?.play(axis==='x'?'bubble':'swoosh',true);
 }
}
function splashSnapSound(){window.SplashFX?.play('bubble',true);if(!splashEdgeY)window.SplashFX?.play('swoosh',true);}

function stopSplashRestore(){if(splashRestoreTimer!==null){clearTimeout(splashRestoreTimer);splashRestoreTimer=null}}
function freezeSplash(){els.card?.setAttribute("data-snap-engaged","");}
function unfreezeSplash(){requestAnimationFrame(()=>{if(!state.isDragging)els.card?.removeAttribute("data-snap-engaged")})}
function handleStart(event) {
  const tag = event.target.tagName;
  splashSuppressClick=false;
  if(event.target.closest('button,input,textarea,select,a,.orb-menu-trigger,[data-tts-ignore]')){stopSplashRestore();return;}
  if(state.pointerId!==null&&state.pointerId!==undefined)return;

  const isFloat = state.isOrb || state.isHud || state.isDockBottom;
  if (!isFloat && !els.header?.contains(event.target)) return;
  stopSplashRestore();splashSuppressClick=false;splashDragSoundPlayed=false;splashEdgeX="";splashEdgeY=""; window.SplashFX?.warm();

  state.startX = event.clientX;
  state.startY = event.clientY;
  state.pointerId = event.pointerId;

  if (isFloat) {
    state.isDragging = true;
    try { els.card.setPointerCapture(event.pointerId); } catch (_) {}
    const rect = els.card.getBoundingClientRect();
    state.dragOffsetX = event.clientX - rect.left;
    state.dragOffsetY = event.clientY - rect.top;
    freezeSplash();els.card.style.transition = 'none';
    return;
  }

  state.timer = setTimeout(() => {
    transmuteToOrb(event);
    saveUIState();
  }, LONG_PRESS_MS);
}

function handleMove(event) {
  if(state.pointerId!==event.pointerId)return;
  if (!state.isOrb && !state.isHud && !state.isDockBottom && state.timer) {
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    const distance = Math.hypot(dx, dy);
    if (distance > 12 && (dy < -10 || Math.abs(dx) > 18)) {
      clearTimeout(state.timer);
      state.timer = null;
      transmuteToOrb(event);
      const rect = els.card.getBoundingClientRect();
      state.dragOffsetX = event.clientX - rect.left;
      state.dragOffsetY = event.clientY - rect.top;
      try { els.card.setPointerCapture(event.pointerId); } catch (_) {}
      els.card.style.transition = 'none';
    }
  }

  if (!state.isDragging) return;
  if(!splashDragSoundPlayed && Math.hypot(event.clientX-state.startX,event.clientY-state.startY)>12){splashSuppressClick=true;splashDragSoundPlayed=true;window.SplashFX?.play("drag");}
  event.preventDefault();

  const vh = window.innerHeight;
  const cardH = els.card.offsetHeight || 68;

  if (state.isOrb) {
    const x = event.clientX - state.dragOffsetX;
    const y = event.clientY - state.dragOffsetY;
    const maxX=Math.max(0,window.innerWidth-(els.card.offsetWidth||68));
    const maxY=Math.max(0,vh-cardH);
    // The Orb cannot disappear past the viewport. Entering a wall fires once; leaving rearms it.
    const edgeX=x<=0?'left':x>=maxX?'right':'';
    const edgeY=y<HUD_SNAP_THRESHOLD?'top':y+cardH>vh-DOCK_SNAP_THRESHOLD?'bottom':'';
    splashContact('x',edgeX);splashContact('y',edgeY);
    els.card.style.left = `${Math.min(maxX,Math.max(0,x))}px`;
    els.card.style.top = `${Math.min(maxY,Math.max(0,y))}px`;

    if (y < HUD_SNAP_THRESHOLD) {
      els.snapZone?.classList.add('active');
      els.snapZoneBottom?.classList.remove('active');
    } else if (y + cardH > vh - DOCK_SNAP_THRESHOLD) {
      els.snapZoneBottom?.classList.add('active');
      els.snapZone?.classList.remove('active');
    } else {
      els.snapZone?.classList.remove('active');
      els.snapZoneBottom?.classList.remove('active');
    }
  }
  else if (state.isHud) {
    const deltaY = event.clientY - state.startY;
    if (deltaY > 0) {
      els.card.style.setProperty('--hud-drag-y', (deltaY*.4)+'px');
      if (deltaY > SWIPE_DOWN_THRESHOLD) els.snapZone?.classList.add('active');
      else els.snapZone?.classList.remove('active');
    }
  }
  else if (state.isDockBottom) {
    const deltaY = event.clientY - state.startY;
    if (deltaY < 0) {
      els.card.style.setProperty('--hud-drag-y', (deltaY*.4)+'px');
      if (deltaY < -SWIPE_DOWN_THRESHOLD) els.snapZoneBottom?.classList.add('active');
      else els.snapZoneBottom?.classList.remove('active');
    }
  }
}

function handleEnd(event) {
  if(state.pointerId!==event.pointerId)return;
  if(event.target.closest?.(".card-dots")){state.pointerId=null;return;}
  if (state.timer) { clearTimeout(state.timer); state.timer = null; }

  if (state.isDragging) {
    state.isDragging = false;
    try { els.card.releasePointerCapture?.(state.pointerId); } catch (_) {}
    freezeSplash();
    els.snapZone?.classList.remove('active');
    els.snapZoneBottom?.classList.remove('active');

    const vh = window.innerHeight;

    if (state.isOrb) {
      const y=event.clientY-state.dragOffsetY;
      const cardH=els.card.offsetHeight||68;
      if (y<HUD_SNAP_THRESHOLD || event.clientY<HUD_SNAP_THRESHOLD) {
        splashSnapSound();setMode('hud');
      } else if (y+cardH>vh-DOCK_SNAP_THRESHOLD || event.clientY>vh-DOCK_SNAP_THRESHOLD) {
        splashSnapSound();setMode('dock-bottom');
      } else {
        saveUIState();
      }
    }
    else if (state.isHud) {
      const deltaY = event.clientY - state.startY;
      if (window.SplashEdgeHandle?.gesture(deltaY)) {
        els.card.style.removeProperty('--hud-drag-y');
      } else if (deltaY > SWIPE_DOWN_THRESHOLD) {
        const x = event.clientX - 34;
        const y = event.clientY - 10;
        els.card.style.left = `${x}px`;
        els.card.style.top = `${y}px`;
        splashSnapSound();setMode('orb');
      } else {
        els.card.style.removeProperty('--hud-drag-y');
      }
    }
    else if (state.isDockBottom) {
      const deltaY = event.clientY - state.startY;
      if (window.SplashEdgeHandle?.gesture(deltaY)) {
        els.card.style.removeProperty('--hud-drag-y');
      } else if (deltaY < -SWIPE_DOWN_THRESHOLD) {
        const x = event.clientX - 34;
        const y = event.clientY - 34;
        els.card.style.left = `${x}px`;
        els.card.style.top = `${y}px`;
        splashSnapSound();setMode('orb');
      } else {
        els.card.style.removeProperty('--hud-drag-y');
      }
    }
  } else {
    if (!state.isOrb && !state.isHud && !state.isDockBottom && els.header?.contains(event.target)) {
      toggleCardState();
    }
  }
  state.pointerId = null;
  els.card.style.transition='';unfreezeSplash();
}

els.card?.addEventListener('click',event=>{if(splashSuppressClick){event.preventDefault();event.stopImmediatePropagation();splashSuppressClick=false}},true);
els.card?.addEventListener('pointerdown', handleStart, { passive: false });
window.addEventListener('pointermove', handleMove, { passive: false });
window.addEventListener('pointerup', handleEnd, { passive: false });
window.addEventListener('pointercancel', event=>{if(state.pointerId!==event.pointerId)return;els.card?.style.removeProperty('--hud-drag-y');if(state.timer){clearTimeout(state.timer);state.timer=null}if(state.isDragging){state.isDragging=false;els.card.style.transition='';els.snapZone?.classList.remove('active');els.snapZoneBottom?.classList.remove('active');saveUIState()}state.pointerId=null;els.card?.removeAttribute('data-snap-engaged')});

/* =============================================================
   UI HELPERS
   ============================================================= */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function showToaster(text, type = 'default') {
  const wrap = document.getElementById('toasterWrap');
  if (!wrap) return;
  const toaster = document.createElement('div');
  toaster.className = `toaster ${type}`;
  toaster.textContent = text;
  wrap.appendChild(toaster);
  setTimeout(() => toaster.classList.add('show'), 10);
  setTimeout(() => {
    toaster.classList.remove('show');
    setTimeout(() => toaster.remove(), 300);
  }, 2500);
}

function toggleSection(id, forceOpen = false) {
  const element = document.getElementById(id);
  if (!element) return;
  const hidden = element.classList.contains('activation-hidden');
  if (forceOpen && !hidden) return;
  if (forceOpen) {
    element.classList.remove('activation-hidden');
    element.classList.add('activation-open');
  } else {
    element.classList.toggle('activation-hidden', !hidden);
    element.classList.toggle('activation-open', hidden);
  }
}
window.toggleSection = toggleSection;

/* =============================================================
   INPUT SYNC
   ============================================================= */
els.input?.addEventListener('input', event => {
  const value = event.target.value;
  STATE.user = value;
  userName = value;
  localStorage.setItem('di_userName', value);
  updateInterface(value);
  saveData();
});

els.copyActBtn?.addEventListener('click', async () => {
  const text = els.actPre?.innerText || '';
  try {
    await navigator.clipboard.writeText(text);
    showToaster('Ativação copiada', 'success');
  } catch (_) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      showToaster('Ativação copiada', 'success');
    } catch (error) {
      showToaster('Erro ao copiar ativação', 'error');
    }
  }
});

els.saveSystemBtn?.addEventListener('click', () => {
  infodoseName = els.infodoseNameInput?.value.trim() || '';
  const newKey = els.apiKeyInput?.value.trim() || '';
  const newModel = els.modelSelect?.value.trim() || '';
  if (newKey) {
    apiKey = newKey;
    localStorage.setItem('di_apiKey', apiKey);
    const active = STATE.keys.find(key => key.active);
    if (active) { active.token = newKey; saveData(); }
  }
  modelName = newModel || modelName;
  localStorage.setItem('di_modelName', modelName);
  localStorage.setItem('di_infodoseName', infodoseName);
  toggleSection('systemCard', false);
  showToaster('Configurações salvas.', 'success');
});

/* =============================================================
   MODE BUTTONS
   ============================================================= */
els.btnModeCard?.addEventListener('click', () => setMode('card'));
els.btnModeOrb?.addEventListener('click', () => setMode('orb'));
els.btnModeHud?.addEventListener('click', () => setMode('hud'));
els.btnModeDock?.addEventListener('click', () => setMode('dock-bottom'));

/* =============================================================
   HEADER / MENU / CONTEXT
   ============================================================= */
els.avatarTgt?.addEventListener('click', event => {
  event.stopPropagation();
  if (!state.isOrb && !state.isHud && !state.isDockBottom) openManager();
});

els.orbMenuTrigger?.addEventListener('click', event => {
  event.stopPropagation();
  setMode('card');
  toggleSection('systemCard', true);
});

els.hudMenuBtn?.addEventListener('click', event => {
  event.stopPropagation();
  setMode('card');
  toggleSection('systemCard', true);
});

els.header?.addEventListener('click', event => {
  if ((state.isHud || state.isDockBottom) && !state.isDragging && !event.target.closest('.hud-menu-btn,.card-dots')) {
    setMode('card');
  }
});

els.card?.addEventListener('contextmenu', event => {
  if (state.isOrb || state.isHud || state.isDockBottom) {
    event.preventDefault();
    setMode('card');
  }
});

/* =============================================================
   SECTION BUTTONS
   ============================================================= */
document.getElementById('activationToggle')?.addEventListener('click', () => toggleSection('activationCard'));
document.getElementById('systemToggle')?.addEventListener('click', () => toggleSection('systemCard'));

[['activationToggle','activationCard'],['systemToggle','systemCard']].forEach(([triggerId, targetId]) => {
  document.getElementById(triggerId)?.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleSection(targetId);
    }
  });
});

/* =============================================================
   FIRST PREVIEW / FORCE PREVIEW / RESTORE
   ============================================================= */
function showFirstRunPreviewIfNeeded() {
  try {
    if (localStorage.getItem(FIRST_PREVIEW_KEY)) return;
    if (state.isOrb || state.isHud || state.isDockBottom) return;
    const raw = localStorage.getItem(UI_STATE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.mode === 'orb') return;
      } catch (_) {}
    }
    els.card?.classList.add('closed');
    if (els.smallPreview) {
      els.smallPreview.style.display = 'flex';
      els.smallPreview.style.opacity = '0';
      requestAnimationFrame(() => {
        els.smallPreview.style.transition = 'opacity 260ms ease-out';
        els.smallPreview.style.opacity = '1';
      });
    }
    els.card?.classList.remove('content-visible');
    localStorage.setItem(FIRST_PREVIEW_KEY, '1');
    saveUIState();
  } catch (error) {
    console.error('First preview error:', error);
  }
}

function forceSmallPreview() {
  state.isOrb = false;
  state.isHud = false;
  state.isDockBottom = false;
  els.card?.classList.remove('orb', 'hud', 'dock-bottom');
  els.card?.classList.add('closed');
  els.card?.classList.remove('content-visible');
  if (!els.card) return;
  els.card.style.left = '';
  els.card.style.top = '';
  els.card.style.transform = '';
  els.card.style.opacity = '0';
  els.card.style.transition = 'opacity 400ms ease';
  els.card.dataset.mode = 'card';
  requestAnimationFrame(() => { els.card.style.opacity = '1'; });
}

function restoreSavedMode(mode, left, top) {
  if(mode==='orb'){const x=parseFloat(left),y=parseFloat(top);if(Number.isFinite(x))left=Math.max(0,Math.min(innerWidth-68,x))+'px';if(Number.isFinite(y))top=Math.max(0,Math.min(innerHeight-68,y))+'px';}
  if (!els.card) return;
  els.card.style.transition = 'all 600ms var(--ease-smooth)';
  if (mode === 'orb') {
    if (left) els.card.style.left = left;
    if (top) els.card.style.top = top;
    setMode('orb',true);
  } else if (mode === 'hud') {
    setMode('hud');
  } else if (mode === 'dock-bottom') {
    setMode('dock-bottom');
  } else {
    setMode('card');
    els.card.classList.remove('closed');
    els.card.classList.add('content-visible');
  }
}

/* =============================================================
   CLOCK / PORTAL
   ============================================================= */
function updateClock() {
  if (!els.clock) return;
  els.clock.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 1000);

function goToIndex() {
  const target = document.body.dataset.portalTarget || 'index.html';
  try { window.location.href = new URL(target,new URL("../",location.href)).href; }
  catch (error) { console.error('Portal navigation error:', error); }
}
window.goToIndex = goToIndex;

window.addEventListener('di:interface:update', () => {
  document.documentElement.dataset.diReady = 'true';
});

/* =============================================================
   GLOBAL API
   ============================================================= */
window.FUSION_CORE = {
  version: 'MONOLITH-v1',
  state: STATE,
  ui: state,
  elements: els,
  crypto: CRYPTO,
  updateInterface,
  updateSecurityUI,
  renderKeysList,
  saveData,
  loadData,
  saveUIState,
  loadUIState,
  setMode,
  toggleSection,
  openManager,
  showToaster,
  makeOrbAvatar,
  createAsciiActivation,
  root369
};

/* =============================================================
   INITIALIZATION
   ============================================================= */
(async function initFusionCore() {
  try {
    els.card?.classList.add('active');
    els.avatarTgt?.classList.add('shown');
    await loadData();

    const initialName = STATE.user || userName || localStorage.getItem('di_userName') || 'Convidado';
    updateInterface(initialName);

    const rawUi = localStorage.getItem(UI_STATE_KEY);
    let savedMode = 'card', savedLeft = null, savedTop = null;
    if (rawUi) {
      try {
        const parsed = JSON.parse(rawUi);
        savedMode = parsed.mode || 'card';
        savedLeft = parsed.left || null;
        savedTop = parsed.top || null;
      } catch (_) {}
    }

    if(savedMode!=='card'){restoreSavedMode(savedMode,savedLeft,savedTop)}
    else{forceSmallPreview();splashRestoreTimer=setTimeout(()=>{splashRestoreTimer=null;restoreSavedMode(savedMode,savedLeft,savedTop)},900)}

    updateSecurityUI();
    renderKeysList();
    showFirstRunPreviewIfNeeded();

    document.documentElement.dataset.fusionCore = 'ready';
    console.info('⚡ Fusion Core MONOLITH v1 ready');
  } catch (error) {
    console.error('Fusion Core initialization failed:', error);
    showToaster('Falha na inicialização do Fusion Core.', 'error');
  }
})();
/* One native handle, two edge modes. No second animation/drag/audio engine. */
(()=>{
 const card=els.card,head=els.header,grip=card.querySelector('[data-splash-handle]');
 if(!grip||window.SplashEdgeHandle)return;
 let hidden=false,gesture=null,suppress=false;
 const threshold=30;
 function edge(){return card.classList.contains('hud')?'hud':card.classList.contains('dock-bottom')?'dock-bottom':null}
 function paint(){
  card.toggleAttribute('data-splash-concealed',hidden);
  head.inert=hidden;
  if(hidden)head.setAttribute('aria-hidden','true');else head.removeAttribute('aria-hidden');
  grip.setAttribute('aria-expanded',String(!hidden));
  grip.setAttribute('aria-label',hidden?'Mostrar barra':'Recolher barra');
  grip.title=grip.getAttribute('aria-label');
 }
 function setHidden(v){hidden=!!v&&!!edge();paint();return hidden}
 function handleGesture(dy){
  const mode=edge();if(!mode||Math.abs(dy)<threshold)return false;
  const outward=mode==='hud'?dy<0:dy>0;
  if(outward){setHidden(true);return true}
  if(hidden){setHidden(false);return true}
  return false;
 }
 function inward(e){
   const bottom=edge()==='dock-bottom';
   card.style.left=(e.clientX-34)+'px';card.style.top=(e.clientY-(bottom?34:10))+'px';
   splashSnapSound();setMode('orb');
 }
 grip.addEventListener('pointerdown',e=>{
   if(!edge()||!e.isPrimary||e.button!==0)return;
   stopSplashRestore();suppress=false;gesture={id:e.pointerId,y:e.clientY};splashDragSoundPlayed=false;splashEdgeX='';splashEdgeY='';window.SplashFX?.warm();
   try{grip.setPointerCapture(e.pointerId)}catch{}
 });
 grip.addEventListener('pointermove',e=>{
   if(gesture?.id!==e.pointerId)return;
   if(!splashDragSoundPlayed&&Math.abs(e.clientY-gesture.y)>12){splashDragSoundPlayed=true;window.SplashFX?.play('drag')}
 });
 grip.addEventListener('pointerup',e=>{
   if(gesture?.id!==e.pointerId)return;
   const dy=e.clientY-gesture.y;gesture=null;
   if(Math.abs(dy)>=threshold){suppress=true;if(!handleGesture(dy))inward(e)}
 });
 grip.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId){gesture=null;suppress=true}});
 grip.addEventListener('click',e=>{
   e.stopPropagation();if(suppress&&e.detail!==0){suppress=false;return}
   suppress=false;setHidden(!hidden);
 });
 window.SplashEdgeHandle=Object.freeze({gesture:handleGesture,setHidden,syncMode(){if(!edge())setHidden(false)},get hidden(){return hidden}});
 paint();
})();


;
/* Script 2 id="splash-theme-d7" — source order */
(()=>{
'use strict';
(()=>{
if(window.GitVivoTheme)return;
const W=window, root=document.documentElement;
const modes=['night','day','sunset'], keys=['di_themeMode','dual-theme'];
const metaByMode={
    night: {
      label: "Noite (Night)",
      metaColor: "#0b1020",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>'
    },
    day: {
      label: "Dia (Day)",
      metaColor: "#d0e9ff",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><circle cx="12" cy="12" r="5"></circle><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path></svg>'
    },
    sunset: {
      label: "Pôr do Sol (Sunset)",
      metaColor: "#fb923c",
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M17 18a5 5 0 0 0-10 0"></path><line x1="12" y1="9" x2="12" y2="2"></line><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"></line><line x1="1" y1="18" x2="3" y2="18"></line><line x1="21" y1="18" x2="23" y2="18"></line><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"></line><line x1="23" y1="22" x2="1" y2="22"></line><polyline points="16 5 12 9 8 5"></polyline></svg>'
    }
  };
const normalize=value=>modes.includes(value)?value:value==='light'?'day':value==='dark'?'night':null;
const trusted=new Set([location.origin,'https://www.infodose.com.br','https://infodose.com.br','https://kodux78k.github.io']);
const parentOrigin=()=>{
  if(parent===W)return null;
  try{const origin=parent.location.origin;if(origin!=='null' && trusted.has(origin))return origin;}catch(_){}
  try{const origin=new URL(document.referrer).origin;if(origin!=='null' && trusted.has(origin))return origin;}catch(_){}
  return null;
};
const ctrl=new AbortController(), opts={signal:ctrl.signal};let own=null, owner=null;
W.GitVivoTheme={destroy(){ctrl.abort();if(W.DualTheme===own)delete W.DualTheme;delete W.GitVivoTheme;},normalize};
function get(){return normalize(root.dataset.theme)||'night';}
function render(mode){
  const meta=metaByMode[mode], button=document.getElementById('theme-dot');
  if(button){button.innerHTML=meta.svg;button.dataset.theme=mode;button.title='Tema: '+meta.label+' (toque para alternar)';button.setAttribute('aria-label','Tema atual: '+meta.label);}
  const barColor=document.querySelector('#metaThemeColor,meta[name="theme-color"]');
  if(barColor)barColor.content=meta.metaColor;
}
function apply(next,source){
  const mode=normalize(next);if(!mode)return false;
  const changed=root.dataset.theme!==mode;
  root.dataset.theme=mode;if(document.body)document.body.dataset.mode=mode;render(mode);
  if(!changed && source!=='init')return true;
  try{for(const key of keys)localStorage.setItem(key,mode);}catch(_){}
  W.dispatchEvent(new CustomEvent('dual:theme-change',{detail:{theme:mode,mode,meta:metaByMode[mode]}}));
  if(source==='dot'){const origin=parentOrigin();let hostPlays=false;try{hostPlays=parent!==W&&parent.location.origin===location.origin&&typeof parent.DualTheme?.next==='function'}catch{}if(origin)parent.postMessage({type:'KOB_SET_THEME',theme:mode},origin);if(!hostPlays)W.SplashFX?.play('cristal',true);}
  return true;
}
function init(){
  owner=W.DualTheme;
  if(owner && typeof owner.set==='function' && typeof owner.get==='function')return;
  own={modes,set:value=>apply(value,'direct'),get,toggle:()=>apply(modes[(modes.indexOf(get())+1)%modes.length],'dot')};
  W.DualTheme=own;
  document.getElementById('theme-dot')?.addEventListener('click',event=>{event.stopPropagation();own.toggle();},opts);
  W.addEventListener('message',event=>{
    if(parent===W||event.source!==parent||event.origin!==parentOrigin()||event.data?.type!=='KOB_THEME_CHANGE')return;
    apply(event.data.theme??event.data.mode,'parent');
  },opts);
  W.addEventListener('storage',event=>{if(keys.includes(event.key))apply(event.newValue,'storage');},opts);
  let initial;
  if(parentOrigin()===location.origin)try{initial=normalize(parent.CobTheme?.get?.()??parent.DualTheme?.get?.()??parent.document.documentElement.dataset.theme);}catch(_){}
  if(!initial)try{for(const key of keys){initial=normalize(localStorage.getItem(key));if(initial)break;}}catch(_){}
  if(!initial)try{initial=normalize(localStorage.getItem('theme'))}catch(_){}
  if(!initial){const h=new Date().getHours();initial=h>=6&&h<18?'day':'night';}
  apply(initial,'init');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true,...opts});else init();
})();

})();
;
/* Script 3 id="splash-bg-d7" — source order */
/* 78F Background Engine: read the exact existing library and settings. No gallery or second writer. */
(()=>{'use strict';
if(window.SplashBGSync)return;
const keys=['di_bgImages','di_bg_opacity','di_bg_blend','di_bg_active','di_bg_auto'];
const blends=['normal','multiply','screen','overlay','soft-light','luminosity'];
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
function safeURL(value){
 if(typeof value!=='string')return '';
 if(/^data:image\/(?:png|jpeg|jpg|webp|gif|avif|bmp);base64,[A-Za-z0-9+/=]+$/i.test(value))return value;
 try{const u=new URL(value,new URL("../",location.href));return /^(https?:)$/.test(u.protocol)?u.href:''}catch{return ''}
}
let layer=document.querySelector('#bg-layer-fixed');if(!layer){layer=document.createElement('div');layer.id='bg-layer-fixed';layer.setAttribute('aria-hidden','true');document.body.prepend(layer)}
let prior='';
function refresh(){
 let list=[];try{const value=JSON.parse(read(keys[0])||'[]');if(Array.isArray(value))list=value}catch{}
 const raw=read(keys[3]),i=raw===null||raw===''?-1:Number(raw);
 const active=(Number.isInteger(i)&&list[i]?.data?list[i]:list.find(x=>x?.active&&x.data))||{};
 const url=safeURL(active.data),op=read(keys[1]),val=op===null||op===''?18:Number(op),opacity=Number.isFinite(val)?Math.max(0,Math.min(100,val)):18;
 const blend=blends.includes(read(keys[2]))?read(keys[2]):'overlay';
 const state=JSON.stringify([url,opacity,blend]);if(state===prior)return;prior=state;
 layer.style.backgroundImage=url?'url('+JSON.stringify(url)+')':'none';layer.style.opacity=url?String(opacity/100):'0';layer.style.mixBlendMode=blend;
}
window.addEventListener('storage',e=>{if(e.key===null||keys.includes(e.key))refresh()});
window.addEventListener('di:storage',e=>{if(!e.detail?.key||keys.includes(e.detail.key))refresh()});
window.addEventListener('di:bg:sync',refresh);window.addEventListener('di:bg:requestSync',refresh);
window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
window.SplashBGSync=Object.freeze({refresh});refresh();
})();

;
/* Script 4 id="splash-sfx-owner-d7" — source order */
/* Reuse the same-origin Tone vendor already in the Infodose repo. No external CDN. */
(()=>{'use strict';
const parentOwner=()=>{try{return parent!==window&&parent.location.origin===location.origin&&typeof parent.DualSFX?.sfx==='function'?parent.DualSFX:null}catch{return null}};
const enabled=()=>{try{return localStorage.getItem('di_sfxEnabled')!=='false'}catch{return true}};
let pending=null;
window.KOBLoadTone=window.KOBLoadTone||function(){
 if(window.Tone)return Promise.resolve(window.Tone);
 if(pending)return pending;
 pending=new Promise((resolve,reject)=>{
  const el=document.createElement('script');
  const official=['https://www.infodose.com.br','https://infodose.com.br'].includes(location.origin);
  el.src=(official?location.origin:'https://www.infodose.com.br')+'/KOBLLUX/KOBLLUX-V85-optimized/vendor/Tone.js';
  el.onload=()=>window.Tone?resolve(window.Tone):reject(new Error('Tone indisponível'));
  el.onerror=()=>reject(new Error('Tone indisponível'));
  document.head.append(el);
 }).catch(e=>{pending=null;throw e});
 return pending;
};
let last=-Infinity;const lastEffect=new Map();
function play(name,force=false){
 const now=performance.now();
 if(!enabled()||(!force&&now-last<240)||now-(lastEffect.get(name)??-Infinity)<120)return Promise.resolve(false);
 last=now;lastEffect.set(name,now);
 const root=document.documentElement,ctx={h1:root.dataset.hue1||'188',h2:root.dataset.hue2||'210'};
 const owner=parentOwner()||window.DualSFX;
 if(!owner||owner.get?.()===false)return Promise.resolve(false);
 try{return Promise.resolve(owner.sfx(name,ctx)).catch(()=>false)}catch{return Promise.resolve(false)}
}
function warm(){
 if(!enabled()||parentOwner())return;
 window.KOBLoadTone().then(t=>{if(navigator.userActivation?.isActive)t.start().catch(()=>{})}).catch(()=>{});
}
window.SplashFX=Object.freeze({play,warm,parentOwner,enabled});
if(enabled()&&!parentOwner())window.KOBLoadTone().catch(()=>{});
})();

;
/* Script 5 id="splash-sfx-original-d7" — source order */


/* 13-sfx */
(()=>{
"use strict";
if(window.SplashFX?.parentOwner() || typeof window.DualSFX?.sfx==='function')return;
const ROOT=document.documentElement;const SFX_DOT=null; // SplashDots owns this control.
  const SFX_STORAGE_KEY = "di_sfxEnabled";

  const SFX_ICONS = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><line x1="2" y1="2" x2="22" y2="22"></line></svg>'
  };

  let sfxEpoch=0;
  const SND = { enabled: true, started: false, synths: {}, reverb: null, delay: null };
  const KOBSonoro = window.KOBSonoro = window.KOBSonoro || {};

  async function ensureAudio() {
    if (!SND.enabled) return false;
    if (SND.started) return true;
    if (typeof Tone === "undefined" && window.KOBLoadTone) { try { await window.KOBLoadTone(); } catch (_) {} }
    if (typeof Tone === "undefined") return false;
    try {
      await Tone.start();
      if(SND.started)return true;
      SND.output = new Tone.Gain(SND.enabled ? 1 : 0).toDestination();
      const lim = new Tone.Limiter(-2).connect(SND.output);
      SND.reverb = new Tone.Reverb({ decay: 3.2, wet: 0.38 }).connect(lim);
      SND.delay  = new Tone.FeedbackDelay("8n", 0.24).connect(SND.reverb);

      SND.synths.bubble  = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: .01, decay: .14, sustain: 0, release: .2 } }).connect(SND.reverb);
      SND.synths.crystal = new Tone.PolySynth(Tone.FMSynth, { harmonicity: 3, modulationIndex: 6, envelope: { attack: .005, decay: .38, sustain: 0, release: 1.1 } }).connect(SND.reverb);
      SND.synths.impact  = new Tone.MembraneSynth({ pitchDecay: .05, octaves: 4, envelope: { attack: .001, decay: .28, sustain: 0, release: .38 } }).connect(lim);
      SND.synths.portal  = new Tone.Synth({ oscillator: { type: "sawtooth" }, envelope: { attack: .15, decay: .4, sustain: .2, release: .8 } }).connect(SND.delay);

      SND.started = true;
      return true;
    } catch (_) { return false; }
  }

  function hslToBaseFreq(h1, h2) {
    return { f1: 200 + (h1 / 360) * 700, f2: 200 + (h2 / 360) * 700 };
  }

  KOBSonoro.sfx = async function(desc, colorCtx) {
    if (!SND.enabled) return false;
    const epoch=sfxEpoch;
    if (!await ensureAudio() || !SND.enabled || epoch!==sfxEpoch) return false;
    const body = document.body;
    const d = String(desc || "").toLowerCase();
    const now = Tone.now();
    const h1 = parseInt(colorCtx?.h1 || body?.dataset?.hue1 || "188", 10);
    const h2 = parseInt(colorCtx?.h2 || body?.dataset?.hue2 || "210", 10);
    const { f1, f2 } = hslToBaseFreq(h1, h2);

    try {
      if (/bolha|bubble|gota|pingo|click|nav/.test(d)) {
        const b = f1 * (0.85 + Math.random() * 0.3);
        SND.synths.bubble.triggerAttackRelease(b, .11, now);
        SND.synths.bubble.triggerAttackRelease(b * 1.48, .09, now + .075);
      } else if (/cristal|crystal|vidro|sino/.test(d)) {
        [f1, f1 * 1.5, f1 * 2].forEach((f, i) => {
          try { SND.synths.crystal.triggerAttackRelease(f, .28, now + i * .045); } catch (_) {}
        });
      } else if (/impacto|impact|pancada/.test(d)) {
        SND.synths.impact.triggerAttackRelease("C1", .22, now);
      } else if (/sopro|whoosh|swoosh|drag/.test(d)) {
        const swFilter = new Tone.Filter({ type: "bandpass", frequency: f1 * 0.8, Q: 3.9 }).connect(SND.reverb);
        const swNoise  = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: .22, decay: .16, sustain: .15, release: .34 } }).connect(swFilter);
        swFilter.frequency.setValueAtTime(f1 * 0.1, now);
        swFilter.frequency.exponentialRampToValueAtTime(f2 * 0.4, now + 0.26);
        swFilter.frequency.exponentialRampToValueAtTime(f1 * 0.1, now + 0.62);
        swNoise.triggerAttackRelease(0.38, now);
        setTimeout(() => { try { swNoise.dispose(); swFilter.dispose(); } catch (_) {} }, 1100);
      } else if (/portal|transition/.test(d)) {
        SND.synths.portal.frequency.cancelScheduledValues(now);
        SND.synths.portal.frequency.setValueAtTime(f1 * 0.5, now);
        SND.synths.portal.frequency.exponentialRampToValueAtTime(f2 * 2, now + .45);
        SND.synths.portal.triggerAttackRelease("A3", .36, now);
      } else {
        SND.synths.bubble.triggerAttackRelease(f2 * 0.9, .09, now);
        SND.synths.bubble.triggerAttackRelease(f2 * 1.35, .09, now + .07);
      }
      return true;
    } catch (_) { return false; }
  };

  function stopSFX() {
    try { Object.keys(SND.synths).forEach(k => (SND.synths[k]?.releaseAll ? SND.synths[k].releaseAll() : SND.synths[k]?.triggerRelease?.())); } catch (_) {}
  };

  function applySFX(enabled, options={}) {
    const isOn = Boolean(enabled);
    const changed = SND.enabled !== isOn;
    if(changed)sfxEpoch++;
    SND.enabled = isOn;
    if(SND.output) SND.output.gain.value=isOn?1:0;
    ROOT.dataset.sfx = isOn ? "on" : "off";

    if (SFX_DOT) {
      SFX_DOT.innerHTML = isOn ? SFX_ICONS.on : SFX_ICONS.off;
      SFX_DOT.dataset.sfxActive = String(isOn);
      SFX_DOT.setAttribute("aria-pressed", String(isOn));
      SFX_DOT.setAttribute("title", isOn ? "SFX Sonoro: ATIVO (toque para silenciar)" : "SFX Sonoro: OFF (toque para ativar)");
      SFX_DOT.setAttribute("aria-label", isOn ? "Desativar efeitos sonoros" : "Ativar efeitos sonoros");
    }

    if (!isOn) stopSFX();
    else if(changed && !options.silent) KOBSonoro.sfx("bubble");

    try { localStorage.setItem(SFX_STORAGE_KEY, String(isOn)); } catch (_) {}

    window.dispatchEvent(new CustomEvent("dual:sfx-change", { detail: { enabled: isOn } }));
  }

  function getInitialSFX() {
    try {
      const saved = localStorage.getItem(SFX_STORAGE_KEY);
      if (saved === "false") return false;
    } catch (_) {}
    return true;
  }

  window.DualSFX = {
    set(enabled, options) { applySFX(enabled, options); },
    toggle() { applySFX(ROOT.dataset.sfx !== "on"); },
    get() { return ROOT.dataset.sfx === "on"; },
    sfx: KOBSonoro.sfx
  };

  if (SFX_DOT) {
    SFX_DOT.addEventListener("click", event => {
      event.stopPropagation();
      DualSFX.toggle();
    });
  }


applySFX(getInitialSFX(),{silent:true});
window.addEventListener('storage',e=>{if(e.key===SFX_STORAGE_KEY)applySFX(e.newValue!=='false',{silent:true})});
})();



;
/* Script 6 id="splash-dots-sync-d7" — source order */
/* Controls use existing Dual APIs. No independent reader, no audio engine duplication. */
(()=>{'use strict';
if(window.SplashDots)return;
const root=document.documentElement,tts=document.getElementById('tts-dot'),sfx=document.getElementById('sfx-dot');
const read=k=>{try{return localStorage.getItem(k)!=='false'}catch{return true}};
const trusted=new Set([location.origin,'https://www.infodose.com.br','https://infodose.com.br','https://kodux78k.github.io']);
const parentOrigin=()=>{if(parent===window)return null;try{const o=parent.location.origin;if(o!=='null'&&trusted.has(o))return o}catch{}try{const o=new URL(document.referrer).origin;if(o!=='null'&&trusted.has(o))return o}catch{}return null};
function owner(type){try{if(parent!==window&&parent.location.origin===location.origin){const a=parent[type];if(typeof a?.get==='function'&&typeof a?.set==='function')return a}}catch{}return type==='DualSFX'?window.DualSFX:null}
const icon=(body)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
const speaker='<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>';
const note='<path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle>';
function get(type,key){const a=owner(type);try{return a?a.get()!==false:read(key)}catch{return read(key)}}
function paint(){
 const t=get('DualTTS','di_ttsEnabled'),s=get('DualSFX','di_sfxEnabled');
 root.dataset.tts=t?'on':'off';root.dataset.sfx=s?'on':'off';
 tts.innerHTML=icon(speaker+(t?'<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>':'<line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>'));
 sfx.innerHTML=icon(note+(s?'':'<line x1="2" y1="2" x2="22" y2="22"></line>'));
 for(const [el,key,value,label] of [[tts,'ttsActive',t,'leitura ao clicar'],[sfx,'sfxActive',s,'efeitos sonoros']]){el.dataset[key]=String(value);el.setAttribute('aria-pressed',String(value));el.setAttribute('aria-label',(value?'Desativar ':'Ativar ')+label);el.title=el.getAttribute('aria-label')}
}
function set(type,key,value){
 const a=owner(type);
 if(a){try{a.set(value,type==='DualSFX'?{silent:true}:undefined);paint();return}catch{}}
 if(type==='DualTTS'){const origin=parentOrigin();if(origin)parent.postMessage({type:'KOB_SET_TTS',enabled:value},origin)}
 try{localStorage.setItem(key,String(value))}catch{}
 window.dispatchEvent(new CustomEvent(type==='DualTTS'?'dual:tts-change':'dual:sfx-change',{detail:{enabled:value}}));paint();
}
tts.addEventListener('click',e=>{e.stopPropagation();set('DualTTS','di_ttsEnabled',!get('DualTTS','di_ttsEnabled'))});
sfx.addEventListener('click',e=>{e.stopPropagation();set('DualSFX','di_sfxEnabled',!get('DualSFX','di_sfxEnabled'))});
window.addEventListener('storage',e=>{if(!e.key||['di_ttsEnabled','di_sfxEnabled'].includes(e.key))paint()});
window.addEventListener('dual:tts-change',paint);window.addEventListener('dual:sfx-change',paint);window.addEventListener('focus',paint);
window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==parentOrigin()||e.data?.type!=='KOB_BUS_PONG')return;if(typeof e.data.ttsEnabled==='boolean'){try{localStorage.setItem('di_ttsEnabled',String(e.data.ttsEnabled))}catch{}paint()}});
const origin=parentOrigin();if(origin&&!owner('DualTTS'))parent.postMessage({type:'KOB_BUS_PING'},origin);
window.SplashDots={refresh:paint};paint();
})();

