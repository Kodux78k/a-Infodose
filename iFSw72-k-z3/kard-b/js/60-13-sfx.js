

/* 13-sfx */
(()=>{
"use strict";
const ROOT=document.documentElement;const SFX_DOT=document.getElementById("sfx-dot");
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
    if (typeof Tone === "undefined" && navigator.userActivation?.isActive && window.KOBLoadTone) { try { await window.KOBLoadTone(); } catch (_) {} }
    if (typeof Tone === "undefined") {
      await new Promise(r => {
        const t = setInterval(() => {
          if (typeof Tone !== "undefined" || performance.now() > 6000) { clearInterval(t); r(); }
        }, 100);
      });
    }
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
})();


