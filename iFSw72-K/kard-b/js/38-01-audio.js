

/* iFSw Δ7 · 01-audio */
(function(global){
  'use strict';
  const C=global.IFSWCore;
  if(!C) throw new Error("IFSW: core ausente");
  if(C["01-audioReady"]) return;
  C["01-audioReady"]=true;
  const {state, ROOT, stackWrap, dock, LS_SESSIONS, LS_TABS_PFX, LS_UBASE, SESSION_SEL, INITIAL_ID, MAX_SUSPENDED, IDLE_AFTER_MS, SUSPEND_AFTER_IDLE_MS, SAVE_DEBOUNCE, AUDIO_POLL_MS, AUDIO_STALE_MS, SessionState, Tier, TIER_LIMITS, tabDataMap, timers, sessionStore, suspendedQueue, sessionMeta, audioState, zStack, $, $$, getWin, isMaximized}=C;
  const touchSession=(...args)=>C.touchSession(...args);
  const scheduleSave=(...args)=>C.scheduleSave(...args);
  Object.assign(C,{setAudio,isPlaying,pruneAudioState,readAttrAudio,readMediaSession,readParentSpeech});
  function setAudio(id, playing, source) {
    if (!id) return;
    const prev = audioState.get(id);
    audioState.set(id, {
      playing: !!playing,
      source: source || prev?.source || 'unknown',
      at: Date.now()
    });
    const win = getWin(id);
    if (win) win.dataset.audio = playing ? '1' : '0';
    if (playing && win && win.dataset.state === SessionState.IDLE) {
      touchSession(id);
    }
    scheduleSave();
  }

  function isPlaying(id) {
    const s = audioState.get(id);
    if (!s || !s.playing) return false;
    if (Date.now() - s.at > AUDIO_STALE_MS) {
      audioState.set(id, { ...s, playing: false });
      const win = getWin(id);
      if (win) win.dataset.audio = '0';
      return false;
    }
    return true;
  }

  function pruneAudioState() {
    const alive = new Set($$(SESSION_SEL).map(w => w.id));
    [...audioState.keys()].forEach(id => {
      if (!alive.has(id)) audioState.delete(id);
    });
  }

  function readAttrAudio() {
    $$(SESSION_SEL).forEach(win => {
      if (win.dataset.audio === '1') setAudio(win.id, true, 'attr');
    });
  }

  function readMediaSession() {
    try {
      if (!('mediaSession' in navigator)) return;
      if (navigator.mediaSession.playbackState === 'playing' && global.__lastActiveSessionId) {
        setAudio(global.__lastActiveSessionId, true, 'mediaSession');
      }
    } catch (_) {}
  }

  function readParentSpeech() {
    try {
      global.__parentSpeaking =
        typeof speechSynthesis !== 'undefined' && !!speechSynthesis.speaking;
    } catch (_) {}
  }

  window.addEventListener('message', ev => {
    const d = ev.data;
    if (!d || d.type !== 'ifsw:media') return;
    const iframe = $$('iframe.win-frame').find(f => f.contentWindow === ev.source);
    const win = iframe?.closest('.session-window');
    if (win) setAudio(win.id, !!d.playing, 'postMessage');
  }, false);

})(window);


