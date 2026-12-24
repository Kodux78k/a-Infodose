

/* 12-tts */
(()=>{
"use strict";
const ROOT=document.documentElement;const TTS_DOT=document.getElementById("tts-dot");
  const TTS_STORAGE_KEY = "di_ttsEnabled";

  const TTS_ICONS = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>'
  };

  function applyTTS(enabled) {
    const isOn = Boolean(enabled);
    ROOT.dataset.tts = isOn ? "on" : "off";

    if (TTS_DOT) {
      TTS_DOT.innerHTML = isOn ? TTS_ICONS.on : TTS_ICONS.off;
      TTS_DOT.dataset.ttsActive = String(isOn);
      TTS_DOT.setAttribute("aria-pressed", String(isOn));
      TTS_DOT.setAttribute("title", isOn ? "Click-to-Speech: ATIVO (toque para silenciar)" : "Click-to-Speech: OFF (toque para ativar)");
      TTS_DOT.setAttribute("aria-label", isOn ? "Desativar leitura ao clicar" : "Ativar leitura ao clicar");
    }

    try { localStorage.setItem(TTS_STORAGE_KEY, String(isOn)); } catch (_) {}

    if (window.KOBBus && typeof window.KOBBus.setEnabled === "function") {
      window.KOBBus.setEnabled(isOn);
    }

    window.dispatchEvent(new CustomEvent("dual:tts-change", { detail: { enabled: isOn } }));
  }

  function getInitialTTS() {
    try {
      const saved = localStorage.getItem(TTS_STORAGE_KEY);
      if (saved === "false") return false;
    } catch (_) {}
    return true;
  }

  window.DualTTS = {
    set(enabled) { applyTTS(enabled); },
    toggle() { applyTTS(ROOT.dataset.tts !== "on"); },
    get() { return ROOT.dataset.tts === "on"; }
  };

  if (TTS_DOT) {
    TTS_DOT.addEventListener("click", event => {
      event.stopPropagation();
      DualTTS.toggle();
    });
  }


applyTTS(getInitialTTS());
})();


