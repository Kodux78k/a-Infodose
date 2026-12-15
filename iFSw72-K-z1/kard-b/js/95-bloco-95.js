/* ==========================================================
   FUSION CORE LOGIC (V7) · KODUX NATIVE SVG
   Sem CDN de ícones. Preserva as constantes di_.
   Cole no lugar do JS original, após o HTML do Fusion.
   ========================================================== */

// 03 · NATIVE ICON ENGINE
const FUSION_ICONS = Object.freeze({
  'trash-2': '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 10v7M14 10v7"/>',
  'trash': '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6"/>',
  'plus': '<path d="M12 5v14M5 12h14"/>',
  'minus': '<path d="M5 12h14"/>',
  'x': '<path d="M6 6l12 12M18 6L6 18"/>',
  'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
  'panel-top': '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
  'circle': '<circle cx="12" cy="12" r="9"/>',
  'circle-dot': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
  'rectangle-horizontal': '<rect x="2" y="7" width="20" height="10" rx="4"/>',
  'hud': '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 12h10"/>',
  'lock': '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  'lock-open': '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0"/>',
  'key': '<circle cx="8" cy="8" r="5"/><path d="M12 12l9 9M16 16l3-3"/>',
  'copy': '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  'download': '<path d="M12 3v12M7 10l5 5 5-5M4 17v4h16v-4"/>',
  'upload': '<path d="M12 16V3M7 8l5-5 5 5M4 17v4h16v-4"/>',
  'check': '<path d="M5 12l4 4L19 6"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-up': '<path d="m6 15 6-6 6 6"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H4m7-7-7 7 7 7"/>',
  'arrow-right': '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  'settings': '<path d="M10 3h4l.6 3 2 .9 2.7-1.3 2 3.4-2.2 2 .1 2 2.1 2-2 3.4-2.7-1.2-2 .9-.6 2.9h-4l-.6-2.9-2-.9-2.7 1.2-2-3.4 2.1-2 .1-2-2.2-2 2-3.4 2.7 1.3 2-.9z"/><circle cx="12" cy="12" r="3"/>',
  'sliders-horizontal': '<path d="M3 6h18M3 12h18M3 18h18"/><path d="M8 3v6M16 9v6M10 15v6"/>',
  'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  'user-round': '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  'shield': '<path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6z"/>',
  'shield-check': '<path d="M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6z"/><path d="m8 12 3 3 5-6"/>',
  'eye': '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="m3 3 18 18M10 5h2c6 0 10 7 10 7a18 18 0 0 1-3 4M6 6C3 9 2 12 2 12s4 7 10 7c1 0 2 0 3-.5"/>',
  'power': '<path d="M12 3v9M7 6a9 9 0 1 0 10 0"/>',
  'zap': '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'cpu': '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  'terminal': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 8 4 4-4 4M13 16h4"/>',
  'code': '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  'fingerprint': '<path d="M4 10a8 8 0 0 1 16 0v3M7 13v-3a5 5 0 0 1 10 0v5c0 3-1 5-2 7M10 17v-7a2 2 0 0 1 4 0v6c0 3-1 5-2 6M4 14c0 3-1 4-1 5M7 16c0 2-1 4-2 5"/>',
  'layout-grid': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  'layout-dashboard': '<rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  'credit-card': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  'maximize': '<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
  'minimize': '<path d="M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6"/>',
  'more-horizontal': '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  'more-vertical': '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  'save': '<path d="M4 3h13l4 4v14H3V3z"/><path d="M7 3v7h10V3M7 21v-7h10v7"/>',
  'refresh-cw': '<path d="M20 7a9 9 0 0 0-15-2L3 8m0-5v5h5M4 17a9 9 0 0 0 15 2l2-3m0 5v-5h-5"/>',
  'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>',
  'alert-circle': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5M12 16h.01"/>',
  'external-link': '<path d="M13 5h6v6m0-6-9 9M19 14v6H4V5h6"/>',
  'link': '<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
  'globe': '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  'bot': '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M2 12v4M22 12v4M8 12h.01M16 12h.01M8 16h8"/>',
  'sparkles': '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"/>',
  'activity': '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  'monitor': '<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5M8 21h8"/>',
  'smartphone': '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  'square': '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  'box': '<path d="m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8"/>',
  'database': '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  'folder': '<path d="M3 6h7l2 2h9v12H3z"/>',
  'file-text': '<path d="M5 3h9l5 5v13H5zM14 3v5h5M8 12h8M8 16h8"/>',
  'clipboard': '<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1"/>',
  'hash': '<path d="M10 3 6 21M18 3l-4 18M4 9h17M3 15h17"/>',
  'volume-2': '<path d="M3 9h4l5-4v14l-5-4H3zM15 9a4 4 0 0 1 0 6M18 5a9 9 0 0 1 0 14"/>',
  'volume-x': '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
  'play': '<path d="m6 3 15 9-15 9z"/>',
  'pause': '<path d="M9 4v16M15 4v16"/>',
  'search': '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  'moon': '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
  'grip': '<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>',
  'help-circle': '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17h.01"/>'
});

const FUSION_ICON_ALIASES = Object.freeze({
  close: 'x',
  card: 'panel-top',
  orb: 'circle-dot',
  'key-round': 'key',
  unlock: 'lock-open',
  'unlock-keyhole': 'lock-open',
  'lock-keyhole': 'lock',
  'circle-check': 'check-circle',
  'circle-alert': 'alert-circle',
  'circle-help': 'help-circle',
  ellipsis: 'more-horizontal',
  'ellipsis-vertical': 'more-vertical',
  'maximize-2': 'maximize',
  'minimize-2': 'minimize',
  'panel-top-close': 'panel-top',
  'panel-top-open': 'panel-top',
  'layout-panel-top': 'panel-top',
  'settings-2': 'sliders-horizontal',
  'scan-face': 'user-round',
  'grip-vertical': 'grip',
  'hard-drive': 'database',
  'circle-user': 'user',
  'circle-user-round': 'user-round',
  'square-terminal': 'terminal',
  'square-code': 'code',
  'grid-2x2': 'layout-grid',
  'grid-3x3': 'layout-grid'
});

const fusionMissingIcons = new Set();

function fusionNativeIcon(name, size = 24) {
  const original = String(name || '').trim().toLowerCase();
  const resolved = Object.prototype.hasOwnProperty.call(FUSION_ICON_ALIASES, original)
    ? FUSION_ICON_ALIASES[original]
    : original;
  const found = Object.prototype.hasOwnProperty.call(FUSION_ICONS, resolved);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

  if (!found && !fusionMissingIcons.has(original)) {
    fusionMissingIcons.add(original);
    console.warn('[Fusion Icons] Ícone não cadastrado:', original);
  }

  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  // Classes legadas mantidas apenas para compatibilidade com o CSS existente.
  svg.setAttribute('class', 'native-icon lucide');
  if (/^[a-z0-9-]+$/.test(original)) svg.classList.add('lucide-' + original);
  svg.setAttribute('data-kodux-icon', original);
  svg.innerHTML = found ? FUSION_ICONS[resolved] : FUSION_ICONS['help-circle'];
  return svg;
}

function renderNativeIcons(root = document) {
  const selector = '[data-lucide], i[data-icon], span[data-icon], svg[data-icon]';
  const nodes = Array.from(root.querySelectorAll(selector));
  if (root.matches && root.matches(selector)) nodes.unshift(root);

  nodes.forEach(el => {
    const name = el.getAttribute('data-lucide') || el.getAttribute('data-icon');
    if (!name) return;
    const svg = fusionNativeIcon(name);

    // Preserva id, estilo, dimensões, classes e atributos ARIA do placeholder.
    Array.from(el.attributes).forEach(attr => {
      if (attr.name === 'class') {
        attr.value.split(/\s+/).filter(Boolean).forEach(cls => svg.classList.add(cls));
      } else if (!['data-lucide', 'data-icon', 'data-kodux-icon'].includes(attr.name)) {
        svg.setAttribute(attr.name, attr.value);
      }
    });

    if (svg.hasAttribute('aria-label') || svg.hasAttribute('aria-labelledby')) {
      if (!el.hasAttribute('aria-hidden')) svg.removeAttribute('aria-hidden');
      if (!svg.hasAttribute('role')) svg.setAttribute('role', 'img');
    }

    el.replaceWith(svg);
  });
}

// Compatibilidade para ícones inseridos por outros módulos do Fusion.
// Sem observador global: renderize explicitamente após novas inserções.
window.FusionNativeIcons = Object.freeze({
  create: fusionNativeIcon,
  render: renderNativeIcons,
  missing: () => Array.from(fusionMissingIcons)
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => renderNativeIcons(), { once: true });
} else {
  renderNativeIcons();
}

// 06 · REFERENCES
const els = {
  card: document.getElementById('mainCard'),
  header: document.getElementById('cardHeader'),
  avatarTgt: document.getElementById('avatarTarget'),
  input: document.getElementById('inputUser'),
  lblHello: document.getElementById('lblHello'),
  lblName: document.getElementById('lblName'),
  clock: document.getElementById('clockTime'),
  smallPreview: document.getElementById('smallPreview'),
  smallMiniAvatar: document.getElementById('smallMiniAvatar'),
  smallText: document.getElementById('smallText'),
  smallIdent: document.getElementById('smallIdent'),
  actCard: document.getElementById('activationCard'),
  actPre: document.getElementById('actPre'),
  actName: document.getElementById('actName'),
  actMiniAvatar: document.getElementById('actMiniAvatar'),
  actBadge: document.getElementById('actBadge'),
  // Buttons
  btnModeCard: document.getElementById('btnModeCard'),
  btnModeOrb: document.getElementById('btnModeOrb'),
  btnModeHud: document.getElementById('btnModeHud'),
  orbMenuTrigger: document.getElementById('orbMenuTrigger'),
  hudMenuBtn: document.getElementById('hudMenuBtn'),
  snapZone: document.getElementById('snap-zone'),
  // Keys UI
  keysModal: document.getElementById('keysModal'),
  keyList: document.getElementById('keyList'),
  keyName: document.getElementById('keyNameInput'),
  keyToken: document.getElementById('keyTokenInput'),
  addKeyBtn: document.getElementById('addKeyBtn'),
  closeKeysBtn: document.getElementById('closeKeysBtn'),
  lockVaultBtn: document.getElementById('lockVaultBtn'),
  vaultStatusText: document.getElementById('vaultStatusText'),
  // Vault UI
  vaultModal: document.getElementById('vaultModal'),
  vaultPass: document.getElementById('vaultPassInput'),
  vaultUnlock: document.getElementById('vaultUnlockBtn'),
  vaultCancel: document.getElementById('vaultCancelBtn'),
  // System UI
  systemCard: document.getElementById('systemCard'),
  saveSystemBtn: document.getElementById('saveSystemBtn'),
  copyActBtn: document.getElementById('copyActBtn')
};

// --- CRYPTO UTILS ---
const CRYPTO = {
  algo: { name: 'AES-GCM', length: 256 },
  pbkdf2: { name: 'PBKDF2', hash: 'SHA-256', iterations: 100000 },

  async getKey(password, salt) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      { ...this.pbkdf2, salt: salt }, keyMaterial, this.algo,
      false, ['encrypt', 'decrypt']
    );
  },

  async encrypt(data, password) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await this.getKey(password, salt);
    const encoded = new TextEncoder().encode(JSON.stringify(data));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv }, key, encoded
    );
    const bundle = {
      s: Array.from(salt),
      iv: Array.from(iv),
      d: Array.from(new Uint8Array(encrypted))
    };
    return JSON.stringify(bundle);
  },

  async decrypt(bundleStr, password) {
    try {
      const bundle = JSON.parse(bundleStr);
      const salt = new Uint8Array(bundle.s);
      const iv = new Uint8Array(bundle.iv);
      const data = new Uint8Array(bundle.d);
      const key = await this.getKey(password, salt);
      const decrypted = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv }, key, data
      );
      return JSON.parse(new TextDecoder().decode(decrypted));
    } catch (e) {
      throw new Error('Senha incorreta ou dados corrompidos');
    }
  }
};

// --- STATE & PERSISTENCE ---
const STORAGE_KEY = 'fusion_os_data_v2';
const UI_STATE_KEY = 'fusion_os_ui_state';

let STATE = {
  keys: [],
  user: 'Convidado',
  isEncrypted: false,
  encryptedData: null
};
let SESSION_PASSWORD = null;

// Preservação das constantes di_ compartilhadas com outros apps.
let apiKey = localStorage.getItem('di_apiKey') || '';
let modelName = localStorage.getItem('di_modelName') || 'nvidia/nemotron-3-nano-30b-a3b:free';
let userName = localStorage.getItem('di_userName') || '';
let infodoseName = localStorage.getItem('di_infodoseName') || '';

// Layout do Kard: se o armazenamento estiver cheio, o gesto continua funcionando.
const UI_STATE_TEMP_KEY = UI_STATE_KEY + ':temporary';
let kardUIStateInMemory = null;

function readKardUIState() {
  if (kardUIStateInMemory !== null) return kardUIStateInMemory;
  try {
    const temporary = sessionStorage.getItem(UI_STATE_TEMP_KEY);
    if (temporary !== null) return temporary;
  } catch (_) {}
  try { return localStorage.getItem(UI_STATE_KEY); } catch (_) { return null; }
}

function writeKardUIState(value) {
  try {
    localStorage.setItem(UI_STATE_KEY, value);
  } catch (error) {
    if (error?.name !== 'QuotaExceededError' && error?.name !== 'SecurityError') {
      console.warn('Kard: não foi possível salvar a posição', error);
    }
    kardUIStateInMemory = value;
    try { sessionStorage.setItem(UI_STATE_TEMP_KEY, value); } catch (_) {}
    return;
  }
  kardUIStateInMemory = null;
  try { sessionStorage.removeItem(UI_STATE_TEMP_KEY); } catch (_) {}
}

function resetKardUIState() {
  kardUIStateInMemory = null;
  try { localStorage.removeItem(UI_STATE_KEY); } catch (_) {}
  try { sessionStorage.removeItem(UI_STATE_TEMP_KEY); } catch (_) {}
}

function saveUIState() {
  const mode = els.card.classList.contains('kard-docked') ? 'dock' : (state.isOrb ? 'orb' : (state.isHud ? (state.isBottom ? 'bottom' : 'hud') : 'card'));
  const uiState = {
    mode: mode,
    left: els.card.style.left,
    top: els.card.style.top,
    returnState: window.KardSnap?.returnState() || null
  };
  writeKardUIState(JSON.stringify(uiState));
}

function loadUIState() {
  const raw = readKardUIState();
  if (!raw) return;
  try {
    const ui = JSON.parse(raw);
    if (ui.mode === 'orb' || ui.mode === 'hud') {
      els.card.style.transition = 'none';
      if (ui.mode === 'orb') {
        if (ui.left) els.card.style.left = ui.left;
        if (ui.top) els.card.style.top = ui.top;
        window.setMode('orb', true);
      } else {
        window.setMode('hud', true);
      }
      setTimeout(() => els.card.style.transition = '', 200);
    }
  } catch (e) {
    console.error('UI Load Error', e);
  }
}

function saveData() {
  // Nunca sobrescrever um cofre fechado com dados em claro.
  if (STATE.isEncrypted && !SESSION_PASSWORD) return;
  const payload = { keys: STATE.keys, user: STATE.user };
  if (SESSION_PASSWORD) {
    CRYPTO.encrypt(payload, SESSION_PASSWORD).then(enc => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ isEncrypted: true, data: enc }));
      STATE.isEncrypted = true;
      STATE.encryptedData = enc;
      updateSecurityUI();
    });
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ isEncrypted: false, data: payload }));
  }
}

async function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    STATE.user = userName || 'Convidado';
    updateInterface(STATE.user);
    document.getElementById('apiKeyInput').value = apiKey;
    document.getElementById('infodoseNameInput').value = infodoseName;
    document.getElementById('modelSelect').value = modelName;
    return;
  }
  let parsed;
  try { parsed = JSON.parse(raw); } catch (error) { console.warn('Dados locais inválidos', error); return; }
  if (parsed.isEncrypted) {
    STATE.isEncrypted = true;
    STATE.encryptedData = parsed.data;
    updateSecurityUI();
  } else {
    STATE.keys = parsed.data.keys || [];
    STATE.user = parsed.data.user || 'Convidado';

    const active = STATE.keys.find(k => k.active);
    if (active && active.token) {
      localStorage.setItem('di_apiKey', active.token);
      apiKey = active.token;
    }

    if (STATE.user !== 'Convidado') {
      localStorage.setItem('di_userName', STATE.user);
      userName = STATE.user;
      if (document.getElementById('inputUser')) {
        document.getElementById('inputUser').value = STATE.user;
      }
    }

    updateInterface(STATE.user);
    renderKeysList();
  }

  if (document.getElementById('apiKeyInput')) document.getElementById('apiKeyInput').value = apiKey;
  if (document.getElementById('infodoseNameInput')) document.getElementById('infodoseNameInput').value = infodoseName;
  if (document.getElementById('modelSelect')) document.getElementById('modelSelect').value = modelName;
}

const hashStr = s => {
  let h = 0xdeadbeef;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 2654435761);
  }
  return (h ^ h >>> 16) >>> 0;
};

const createSvg = (id, sz) => `
  <svg viewBox="0 0 100 100" width="${sz}" height="${sz}">
    <defs>
      <linearGradient id="g${id}">
        <stop offset="0%" stop-color="#00f2ff"/>
        <stop offset="100%" stop-color="#bd00ff"/>
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="#080b12" stroke="rgba(255,255,255,0.1)"/>
    <circle cx="50" cy="50" r="20" fill="url(#g${id})" opacity="0.9"/>
  </svg>`;

const createMiniSvg = (name, sz = 30) => {
  const s = hashStr(name || 'D');
  const h1 = s % 360;
  const h2 = (s * 37) % 360;
  const grad = `<linearGradient id="gm${s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h1},90%,50%)"/><stop offset="1" stop-color="hsl(${h2},90%,50%)"/></linearGradient>`;
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 32 32"><defs>${grad}</defs><rect width="32" height="32" rx="8" fill="#0a1016"/><circle cx="16" cy="16" r="6" fill="url(#gm${s})"/></svg>`;
};

function updateInterface(name) {
  const safe = name || 'Convidado';
  els.lblName.innerText = safe;
  els.input.value = safe;
  const activeKey = STATE.keys.find(k => k.active);
  els.smallIdent.innerText = activeKey ? activeKey.name : '--';
  els.actBadge.innerText = activeKey ? `key:${activeKey.name}` : 'v:--';
  els.smallMiniAvatar.innerHTML = createMiniSvg(safe);
  els.actMiniAvatar.innerHTML = createMiniSvg(safe, 36);
  els.actName.innerText = safe;
  els.avatarTgt.innerHTML = createSvg('Main', 64);
  const phrases = ['Foco estável.', 'Ritmo criativo.', 'Percepção sutil.'];
  els.smallText.innerText = activeKey ? `${activeKey.name} [ATIVO]` :
    (safe === 'Convidado' ? 'Aguardando...' : `${safe} · ${phrases[safe.length % phrases.length]}`);
  const line = `+${'-'.repeat(safe.length + 4)}+`;
  els.actPre.innerText = `${line}\n| ${safe.toUpperCase()} |\n${line}\nID: ${hashStr(safe).toString(16)}`;
}

function updateSecurityUI() {
  if (SESSION_PASSWORD) {
    els.vaultStatusText.innerText = 'Cofre Protegido (Destrancado)';
    els.lockVaultBtn.innerText = 'TRANCAR';
  } else if (STATE.isEncrypted) {
    els.vaultStatusText.innerText = 'Cofre Trancado';
    els.lockVaultBtn.innerText = 'REDEFINIR';
  } else {
    els.vaultStatusText.innerText = 'Cofre Aberto (Sem senha)';
    els.lockVaultBtn.innerText = 'CRIAR SENHA';
  }
}

// --- KEYS UI · SVG NATIVO ---
function renderKeysList() {
  els.keyList.innerHTML = '';
  if (STATE.keys.length === 0) {
    els.keyList.innerHTML = '<div style="color:rgba(255,255,255,0.3);text-align:center;padding:20px">Nenhuma chave armazenada.</div>';
    return;
  }

  STATE.keys.forEach(k => {
    const div = document.createElement('div');
    div.className = `key-item ${k.active ? 'active-item' : ''}`;
    div.innerHTML = `
      <div class="meta" style="flex:1">
        <div style="font-weight:700;font-size:0.9rem">${escapeHtml(k.name)}</div>
      </div>
      <div class="actions">
        ${!k.active ? '<button class="small-btn" data-fusion-action="activate">ATIVAR</button>' : '<span style="font-size:0.7rem;font-weight:700;color:var(--neon-cyan);margin-right:10px">ATIVA</span>'}
        <button class="small-btn danger" data-fusion-action="remove" aria-label="Remover chave"></button>
      </div>`;

    const activateBtn = div.querySelector('[data-fusion-action="activate"]');
    const removeBtn = div.querySelector('[data-fusion-action="remove"]');
    if (activateBtn) activateBtn.addEventListener('click', () => window.setActiveKey(k.id));
    const trash = fusionNativeIcon('trash-2', 14);
    trash.style.pointerEvents = 'none';
    removeBtn.appendChild(trash);
    removeBtn.addEventListener('click', () => window.removeKey(k.id));
    els.keyList.appendChild(div);
  });
}

function addKey() {
  const name = els.keyName.value.trim();
  const token = els.keyToken.value.trim();
  if (!name) { showToaster('Nome obrigatório', 'error'); return; }
  const newKey = { id: Date.now().toString(36), name, token, active: STATE.keys.length === 0 };
  STATE.keys.push(newKey);

  if (newKey.active && newKey.token) {
    localStorage.setItem('di_apiKey', newKey.token);
    apiKey = newKey.token;
  }

  saveData();
  renderKeysList();
  updateInterface(STATE.user);
  els.keyName.value = '';
  els.keyToken.value = '';
  showToaster('Chave adicionada!', 'success');
}

window.removeKey = id => {
  if (confirm('Remover chave permanentemente?')) {
    STATE.keys = STATE.keys.filter(k => k.id !== id);
    saveData();
    renderKeysList();
    updateInterface(STATE.user);
  }
};

window.setActiveKey = id => {
  let activatedToken = null;
  STATE.keys.forEach(k => {
    k.active = (k.id === id);
    if (k.active) activatedToken = k.token;
  });

  if (activatedToken) {
    localStorage.setItem('di_apiKey', activatedToken);
    apiKey = activatedToken;
    if (document.getElementById('apiKeyInput')) document.getElementById('apiKeyInput').value = activatedToken;
    showToaster('Chave sincronizada com o Chat.', 'success');
  }

  saveData();
  renderKeysList();
  updateInterface(STATE.user);
};

// --- VAULT EVENTS ---
function openManager() {
  if (STATE.isEncrypted && !SESSION_PASSWORD) {
    els.vaultModal.style.display = 'flex';
    els.vaultPass.focus();
  } else {
    els.keysModal.style.display = 'flex';
  }
}

els.vaultUnlock.addEventListener('click', async () => {
  const pass = els.vaultPass.value;
  try {
    const decrypted = await CRYPTO.decrypt(STATE.encryptedData, pass);
    SESSION_PASSWORD = pass;
    STATE.keys = decrypted.keys;
    STATE.user = decrypted.user;
    const active = STATE.keys.find(k => k.active);

    if (active && active.token) {
      localStorage.setItem('di_apiKey', active.token);
      apiKey = active.token;
    }
    if (STATE.user) {
      localStorage.setItem('di_userName', STATE.user);
      userName = STATE.user;
    }

    els.vaultModal.style.display = 'none';
    els.keysModal.style.display = 'flex';
    els.vaultPass.value = '';
    renderKeysList();
    updateInterface(STATE.user);
    updateSecurityUI();
    showToaster('Cofre destrancado.', 'success');
  } catch (e) {
    showToaster('Senha incorreta.', 'error');
  }
});

els.lockVaultBtn.addEventListener('click', () => {
  if (!SESSION_PASSWORD && !STATE.isEncrypted) {
    const newPass = prompt('Defina uma senha para o Cofre:');
    if (newPass) {
      SESSION_PASSWORD = newPass;
      saveData();
      showToaster('Cofre trancado.', 'success');
    }
  } else if (SESSION_PASSWORD) {
    SESSION_PASSWORD = null;
    els.keysModal.style.display = 'none';
    showToaster('Sessão do cofre encerrada.', 'success');
  } else {
    showToaster('Cofre já criptografado. Desbloqueie para redefinir.', 'error');
  }
  updateSecurityUI();
});

els.vaultCancel.addEventListener('click', () => els.vaultModal.style.display = 'none');
els.closeKeysBtn.addEventListener('click', () => els.keysModal.style.display = 'none');
els.addKeyBtn.addEventListener('click', addKey);

// 09 · CINEMATIC GESTURES & MODES (REFINED V7)
let state = {
  isOrb: false,
  isHud: false,
  isDragging: false,
  timer: null,
  startX: 0,
  startY: 0,
  dragOffsetX: 0,
  dragOffsetY: 0,
  pointerId: null
};

const FIRST_PREVIEW_DURATION = 5000;
const HUD_SNAP_THRESHOLD = 60;
const SWIPE_DOWN_THRESHOLD = 80;
const LONG_PRESS_MS = 350;

let gestureMoved = false;
let gestureAvatar = false;
let suppressClickUntil = 0;
let lastPointer = null;

function currentKardMode() {
  if (els.card.classList.contains('kard-docked')) return 'dock';
  return state.isOrb ? 'orb' : state.isHud ? (state.isBottom ? 'bottom' : 'hud') : 'card';
}
function clearSnapHints() {
  els.snapZone.classList.remove('active');
  document.getElementById('snap-zone-bottom').classList.remove('active');
  window.KardSnap?.highlight(false);
}
function snapTarget(x, y) {
  const button = document.getElementById('btn-arch').getBoundingClientRect();
  if (button.width && button.height && x >= button.left - 3 && x <= button.right + 3 && y >= button.top - 3 && y <= button.bottom + 3) return 'dock';
  if (y <= 60) return 'hud';
  if (y >= innerHeight - 60) return 'bottom';
  return null;
}
function showSnapHint(x, y) {
  const target = snapTarget(x,y);
  els.snapZone.classList.toggle('active', target === 'hud');
  document.getElementById('snap-zone-bottom').classList.toggle('active', target === 'bottom');
  window.KardSnap?.highlight(target === 'dock');
}
function transmuteToOrb(e) {
  if (!e || state.pointerId !== e.pointerId) return;
  clearTimeout(state.timer);
  state.timer = null;
  gestureMoved = true;
  window.setMode('orb', true);
  els.card.getAnimations().forEach(a => a.cancel());
  els.card.classList.remove('animating');
  els.card.style.transition = 'none';
  state.isDragging = true;
  state.dragOffsetX = 34;
  state.dragOffsetY = 34;
  els.card.style.left = `${e.clientX - 34}px`;
  els.card.style.top = `${e.clientY - 34}px`;
  try { els.card.setPointerCapture(e.pointerId); } catch (_) {}
  showSnapHint(e.clientX,e.clientY);
}
function handleStart(e) {
  if (!e.isPrimary || e.button !== 0 || state.pointerId !== null || e.target.closest('input,textarea,select,button,a,summary')) return;
  if (!state.isOrb && !state.isHud && !els.header.contains(e.target)) return;
  cancelPreview();
  state.pointerId = e.pointerId;
  state.startX = e.clientX;
  state.startY = e.clientY;
  state.isDragging = false;
  gestureMoved = false;
  gestureAvatar = Boolean(e.target.closest('#avatarTarget'));
  lastPointer = e;
  if (state.isOrb) {
    const r = els.card.getBoundingClientRect();
    state.dragOffsetX = e.clientX-r.left;
    state.dragOffsetY = e.clientY-r.top;
  } else if (!state.isHud) {
    state.timer = setTimeout(() => transmuteToOrb(lastPointer), LONG_PRESS_MS);
  }
}
function handleMove(e) {
  if (state.pointerId !== e.pointerId) return;
  lastPointer = e;
  if (!gestureMoved && Math.hypot(e.clientX-state.startX,e.clientY-state.startY) < 8) return;
  if (!gestureMoved) {
    gestureMoved = true;
    clearTimeout(state.timer);
    state.timer = null;
    if (!state.isOrb) transmuteToOrb(e);
    else {
      state.isDragging = true;
      els.card.style.transition = 'none';
      try { els.card.setPointerCapture(e.pointerId); } catch (_) {}
    }
  }
  if (!state.isDragging) return;
  if (e.cancelable) e.preventDefault();
  els.card.style.left = `${e.clientX-state.dragOffsetX}px`;
  els.card.style.top = `${e.clientY-state.dragOffsetY}px`;
  showSnapHint(e.clientX,e.clientY);
}
function handleEnd(e) {
  if (state.pointerId !== e.pointerId) return;
  clearTimeout(state.timer);
  state.timer = null;
  const moved = gestureMoved || state.isDragging;
  state.isDragging = false;
  state.pointerId = null;
  lastPointer = null;
  try { if (els.card.hasPointerCapture(e.pointerId)) els.card.releasePointerCapture(e.pointerId); } catch (_) {}
  clearSnapHints();
  if (moved) {
    suppressClickUntil = performance.now()+450;
    const target = snapTarget(e.clientX,e.clientY);
    if (target) window.setMode(target);
    else { window.KardSnap.clampOrb(); saveUIState(); }
    els.card.style.transition = '';
  } else if (!state.isOrb && !state.isHud && !gestureAvatar) toggleCardState();
  gestureMoved = false;
}
els.card.addEventListener('pointerdown', handleStart, {passive:false});
window.addEventListener('pointermove', handleMove, {passive:false});
window.addEventListener('pointerup', handleEnd, {passive:false});
window.addEventListener('pointercancel', e => {
  if (e.pointerId !== state.pointerId) return;
  clearTimeout(state.timer);
  state.timer = null;
  state.pointerId = null;
  state.isDragging = false;
  gestureMoved = false;
  clearSnapHints();
  els.card.style.transition = '';
  window.KardSnap?.clampOrb();
  saveUIState();
});
els.card.addEventListener('click', e => {
  if (performance.now() < suppressClickUntil && !e.target.closest('button,input,textarea,select')) {
    e.preventDefault(); e.stopImmediatePropagation();
  }
}, true);
document.getElementById('openNeuralVaultBtn').addEventListener('click', openManager);
for (const button of [els.orbMenuTrigger,els.hudMenuBtn]) {
  button.addEventListener('click', e => { e.stopPropagation(); window.setMode('card'); });
}
els.header.addEventListener('click', e => {
  if (state.isHud && !e.target.closest('button')) { window.setMode('card'); }
});
els.card.addEventListener('contextmenu', e => {
  if (state.isOrb || state.isHud) { e.preventDefault(); window.setMode('card'); }
});
function updateModeButtons(mode) {
  const map = {card:els.btnModeCard, orb:els.btnModeOrb, hud:els.btnModeHud, bottom:document.getElementById('btnModeDock')};
  Object.entries(map).forEach(([key,button]) => button?.classList.toggle('active-mode',key===mode));
}

function toggleCardState() {
  if (els.card.classList.contains('animating')) return;
  const isClosed = els.card.classList.contains('closed');
  els.card.classList.add('animating');
  if (isClosed) {
    resetKardPanels();
    els.card.classList.remove('closed');
    els.card.animate([
      { transform: 'scale(0.95)', opacity: 0.8 },
      { transform: 'scale(1)', opacity: 1 }
    ], { duration: 400 }).onfinish = () => {
      els.card.classList.remove('animating');
      els.card.classList.add('content-visible');
    };
  } else {
    els.card.classList.remove('content-visible');
    els.card.animate([
      { transform: 'translateY(0)', opacity: 1 },
      { transform: 'translateY(10px)', opacity: 1 }
    ], { duration: 200 }).onfinish = () => {
      els.card.classList.add('closed');
      els.card.classList.remove('animating');
    };
  }
}

function escapeHtml(s) {
  return s ? s.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c])) : '';
}

function showToaster(txt, type = 'default') {
  const t = document.createElement('div');
  t.className = `toaster ${type}`;
  t.innerText = txt;
  document.getElementById('kard-toaster-wrap').appendChild(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, 2500);
}

function toggleSection(id, forceOpen) {
  const el = document.getElementById(id);
  if (!el) return;
  const open = typeof forceOpen === 'boolean'
    ? forceOpen
    : el.classList.contains('activation-hidden');
  el.classList.toggle('activation-hidden', !open);
  el.classList.toggle('activation-open', open);
  const trigger = document.querySelector('[aria-controls="' + id + '"]');
  if (trigger) trigger.setAttribute('aria-expanded', String(open));
  el.inert = !open;
}

function resetKardPanels() {
  toggleSection('activationCard', false);
  toggleSection('systemCard', false);
  document.getElementById('cardBody').scrollTop = 0;
}

// --- LOGIC INIT ---
// O editor do greeting é confirmado no Enter ou blur, no motor final.

els.copyActBtn.addEventListener('click', async () => {
  try {
    const txt = document.getElementById('actPre').innerText;
    await navigator.clipboard.writeText(txt);
    showToaster('Ativação copiada', 'success');
  } catch (e) {
    showToaster('Erro ao copiar ativação', 'error');
  }
});

els.saveSystemBtn.addEventListener('click', () => {
  infodoseName = document.getElementById('infodoseNameInput').value.trim();
  const newKey = document.getElementById('apiKeyInput').value.trim();
  const newModel = document.getElementById('modelSelect').value.trim();

  if (newKey) {
    apiKey = newKey;
    localStorage.setItem('di_apiKey', apiKey);
    if (typeof STATE !== 'undefined') {
      const active = STATE.keys.find(k => k.active);
      if (active) {
        active.token = newKey;
        saveData();
      }
    }
  }

  modelName = newModel || modelName;
  localStorage.setItem('di_modelName', modelName);
  localStorage.setItem('di_infodoseName', infodoseName);
  toggleSection('systemCard', false);
  showToaster('Configurações Salvas (di_ synced)', 'success');
});

// --- FIRST RUN PREVIEW ---
const FIRST_PREVIEW_KEY = 'fusion_orb_smallpreview_shown';

function showFirstRunPreviewIfNeeded() {
  try {
    if (localStorage.getItem(FIRST_PREVIEW_KEY)) return;
    if (state.isOrb || state.isHud) return;
    const rawUi = readKardUIState();
    if (rawUi) {
      try {
        const parsed = JSON.parse(rawUi);
        if (parsed && parsed.mode === 'orb') return;
      } catch (_) {}
    }

    els.card.classList.add('closed');
    if (els.smallPreview) {
      els.smallPreview.style.display = 'flex';
      els.smallPreview.style.opacity = 0;
      requestAnimationFrame(() => els.smallPreview.style.transition = 'opacity 260ms ease-out');
      requestAnimationFrame(() => els.smallPreview.style.opacity = 1);
    }
    els.card.classList.remove('content-visible');
    localStorage.setItem(FIRST_PREVIEW_KEY, '1');
    saveUIState();
  } catch (err) {
    console.error('First preview error', err);
  }
}

// --- INITIAL LOAD (CINEMATIC SMALL PREVIEW) ---
setTimeout(() => {
  els.card.classList.add('active');
  els.avatarTgt.classList.add('shown');
  loadData().catch(error => console.warn('Falha ao carregar Kard', error));

  const rawUi = readKardUIState();
  let savedMode = 'card';
  let savedLeft = null;
  let savedTop = null;

  if (rawUi) {
    try {
      const parsed = JSON.parse(rawUi);
      savedMode = parsed.mode || 'card';
      savedLeft = parsed.left;
      savedTop = parsed.top;
    } catch (e) {}
  }

  forceSmallPreview();
  window.kardPreviewTimer = setTimeout(() => {
    window.kardPreviewTimer = null;
    restoreSavedMode(savedMode, savedLeft, savedTop);
  }, FIRST_PREVIEW_DURATION);
}, 100);

setInterval(() => {
  els.clock.innerText = new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit', minute: '2-digit'
  });
}, 1000);

function forceSmallPreview() {
  state.isOrb = false;
  state.isHud = false;
  els.card.classList.remove('orb', 'hud');
  els.card.classList.add('closed');
  els.card.classList.remove('content-visible');
  els.card.style.left = '';
  els.card.style.top = '';
  els.card.style.transform = '';
  els.card.style.opacity = 0;
  els.card.style.transition = 'opacity 400ms ease';
  requestAnimationFrame(() => { els.card.style.opacity = 1; });
}

function restoreSavedMode(mode, left, top) {
  els.card.style.transition = 'all 600ms var(--ease-smooth)';
  if (mode === 'dock') {
    window.setMode('dock', true);
  } else if (mode === 'orb') {
    if (left) els.card.style.left = left;
    if (top) els.card.style.top = top;
    window.setMode('orb', true);
  } else if (mode === 'hud' || mode === 'bottom') {
    window.setMode(mode);
  } else {
    window.setMode('card');
    els.card.classList.remove('closed');
    els.card.classList.add('content-visible');
  }
}

// 07 · ASCII ACTIVATION ENGINE · PRESERVADO
(function () {
  function getNameValue() {
    const input = document.getElementById('inputUser');
    const saved = localStorage.getItem('di_userName') || '';
    const current = input && input.value ? input.value.trim() : '';
    return current || saved || 'Convidado';
  }

  function root369(name) {
    const clean = (name || '').trim();
    if (!clean) return '--';
    let n = clean.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    while (n > 9) n = String(n).split('').reduce((a, b) => a + Number(b), 0);
    return n;
  }

  function padTo(text, size) {
    text = String(text);
    if (text.length >= size) return text.slice(0, size);
    return text + ' '.repeat(size - text.length);
  }

  function makeMiniAvatarHTML(name, size = 36) {
    const seed = (name || 'DUAL').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const h1 = seed % 360;
    const h2 = (seed * 37) % 360;
    const id = 'g' + seed.toString(36);
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="hsl(${h1},100%,55%)"/>
            <stop offset="100%" stop-color="hsl(${h2},90%,45%)"/>
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="7" fill="#071018"/>
        <circle cx="16" cy="16" r="7" fill="url(#${id})"/>
        <circle cx="16" cy="16" r="13" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1"/>
      </svg>`;
  }

  function createAsciiActivation(name) {
    const clean = (name || '').trim() || 'Convidado';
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

  function updateActivationBlock(name) {
    const els = {
      actPre: document.getElementById('actPre'),
      actName: document.getElementById('actName'),
      actTitle: document.getElementById('actTitle'),
      actMiniAvatar: document.getElementById('actMiniAvatar'),
      actBadge: document.getElementById('actBadge'),
      smallText: document.getElementById('smallText'),
      smallIdent: document.getElementById('smallIdent')
    };
    const data = createAsciiActivation(name);
    if (els.actPre) els.actPre.innerText = data.ascii;
    if (els.actName) els.actName.innerText = data.displayName;
    if (els.actTitle) els.actTitle.innerText = data.title;
    if (els.actMiniAvatar) els.actMiniAvatar.innerHTML = makeMiniAvatarHTML(name || 'DUAL', 36);

    if (els.actBadge) {
      els.actBadge.innerText = `v:${data.root}`;
      els.actBadge.classList.remove('vibe-gold');
      if (data.root === 3 || data.root === 6 || data.root === 9) {
        els.actBadge.classList.add('vibe-gold');
      }
    }

    if (els.smallText) {
      els.smallText.innerText = (name && name.trim()) ? `${name.trim()} · canal ASCII ativo` : 'Aguardando ativação...';
    }
    if (els.smallIdent) {
      els.smallIdent.innerText = (name && name.trim()) ? `v:${data.root}` : '--';
    }
  }

  window.createAsciiActivation = createAsciiActivation;
  window.updateActivationBlock = updateActivationBlock;

  function bindLiveUpdate() {
    const input = document.getElementById('inputUser');
    if (!input) return;
    const run = () => {
      const name = input.value.trim() || 'Convidado';
      localStorage.setItem('di_userName', name);
      updateInterface(name);
      updateActivationBlock(name);
    };
    // Identidade sincronizada pelo motor único v31.
  }

  function hookButtons() {
    const copyBtn = document.getElementById('copyActBtn');
    const dlBtn = document.getElementById('downloadActBtn');
    const actCard = document.getElementById('activationCard');

    if (copyBtn) {
      copyBtn.onclick = async () => {
        const pre = document.getElementById('actPre');
        if (!pre) return;
        try {
          await navigator.clipboard.writeText(pre.innerText);
        } catch (_) {
          const ta = document.createElement('textarea');
          ta.value = pre.innerText;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
      };
    }

    if (dlBtn) {
      dlBtn.onclick = async () => {
        // Dependência opcional original: exportação PNG.
        if (!window.html2canvas || !actCard) return;
        const canvas = await html2canvas(actCard, { backgroundColor: null, scale: 2 });
        const a = document.createElement('a');
        a.download = `activation-${Date.now()}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      // Inicialização centralizada no motor v31.
    });
  } else {
    // Inicialização centralizada no motor v31.
  }
})();
