

/* Contexto compartilhado · sem handlers duplicados */
(function(global){
'use strict';
if(global.IFSWCore) return;
  const ROOT = document.documentElement;
  const stackWrap = document.getElementById('stackWrap');
  const dock = document.getElementById('dock');

  let namespace='';
  try{if(global.parent!==global&&global.frameElement){const f=global.frameElement,w=f.closest('.session-window');const t=w&&global.parent.IFSWCore?.getActiveTab(w);namespace=':child:'+encodeURIComponent((w?.id||f.id||'frame')+':'+(t?.id||'default'));}}catch(_){}
  // O mesmo workspace é retomado no card ou no viewer do portal.
  try { if (new URLSearchParams(location.search).has('kblxSession')) namespace = ':portal:' + encodeURIComponent((localStorage.getItem('di_userName') || 'visitante').trim().normalize('NFKC').toLowerCase()); } catch (_) {}
  // Δ56: separate mutable session snapshots; keep the legacy namespace for migration.
  const legacyNamespace = namespace;
  const instance = new URLSearchParams(location.search).get('workspace') || location.pathname;
  namespace += ':d56:classic:' + encodeURIComponent(instance);
  const LS_SESSIONS = 'dual_sessions_delta45'+namespace;
  const LS_TABS_PFX = 'dual_tabs_delta45_'+namespace;
  const LS_UBASE = 'u_base_value';
  const SESSION_SEL = '.session-window:not(.tab-switcher-overlay)';
  const INITIAL_ID = 'session-iframe';

  const MAX_SUSPENDED = 5;
  const IDLE_AFTER_MS = 45000;
  const SUSPEND_AFTER_IDLE_MS = 90000;
  const SAVE_DEBOUNCE = 250;
  const AUDIO_POLL_MS = 2000;
  const AUDIO_STALE_MS = 8000;

  const SessionState = {
    CREATED: 'created',
    LOADING: 'loading',
    ACTIVE: 'active',
    IDLE: 'idle',
    SUSPENDED: 'suspended',
    CLOSED: 'closed'
  };

  const Tier = {
    FREE: 'free',
    PRO: 'pro',
    PREMIUM: 'premium'
  };

  const TIER_LIMITS = {
    [Tier.FREE]: { maxActive: 2, maxSuspended: 3, maxSessions: 5 },
    [Tier.PRO]: { maxActive: 4, maxSuspended: 6, maxSessions: 12 },
    [Tier.PREMIUM]: { maxActive: 8, maxSuspended: 12, maxSessions: 30 }
  };


  const tabDataMap = new WeakMap();
  const timers = new Map();
  const sessionStore = new Map();
  const suspendedQueue = [];
  const sessionMeta = new Map();
  const audioState = new Map();
  const zStack = [];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const getWin = id => document.getElementById(id);
  const isMaximized = win => !!win?.classList.contains('maximized');

  const state = {currentTier: Tier.FREE, counter: 1, activeWindow: getWin(INITIAL_ID), currentSwitcherWin: null, saveTimer: null};
  global.IFSWCore = {version:'3.6.9-7.8', namespace, legacyNamespace, state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized};
})(window);


