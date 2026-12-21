(function () {
  "use strict";
  if (window.__TL2_HEADER__) return;
  window.__TL2_HEADER__ = true;
  const A = { title: "TL_V2", text: "" };
  const LIM = 22;
  const short = (t) => {
    t = String(t || "").trim();
    return t.length > LIM ? t.slice(0, LIM - 1) + "…" : t;
  };
  function paint() {
    const t = document.getElementById("tl2-title-text");
    const h = document.getElementById("tl2-title-hint");
    if (t) t.textContent = short(A.title) || "TL_V2";
    if (h) h.textContent = A.text ? A.text.length + " ch" : "—";
    document.title = A.title ? A.title + " · TL_V2" : "TL_V2";
  }
  window.KOBActive = {
    get title() {
      return A.title;
    },
    get text() {
      return A.text;
    },
    set(title, text) {
      A.title = String(title || "TL_V2");
      if (text != null) A.text = String(text);
      paint();
      try {
        window.dispatchEvent(
          new CustomEvent("kob:active-changed", {
            detail: { title: A.title, text: A.text },
          }),
        );
      } catch (e) {}
    },
    doc(d) {
      if (!d) return;
      this.set(String(d.name || "").replace(/\.[^.]+$/, ""), d.content || "");
    },
  };
  function watchDocTitle() {
    const inp = document.getElementById("docTitle");
    if (!inp) return false;
    if (inp.__tl2Bound) return true;
    inp.__tl2Bound = "1";
    inp.addEventListener("input", () => {
      A.title = inp.value.trim() || "TL_V2";
      paint();
    });
    if (inp.value.trim()) A.title = inp.value.trim();
    paint();
    return true;
  }
  [300, 1200, 3e3].forEach((t) => setTimeout(watchDocTitle, t));
  if (typeof window.autoBuild === "function") {
    const orig = window.autoBuild;
    window.autoBuild = function (text) {
      const r = orig.apply(this, arguments);
      const t = String(text || "");
      const h1 = (t.match(/^\s*#\s+(.+)$/m) || [])[1] || "TL_V2";
      A.title = h1.replace(/\s+#+\s*$/, "").trim();
      A.text = t;
      paint();
      setTimeout(watchDocTitle, 60);
      return r;
    };
  }
  document.getElementById("tl2-header").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tl2]");
    if (b) {
      const act = b.dataset.tl2;
      if (act === "copy") {
        const md =
          typeof window.getCurrentMarkdown === "function"
            ? window.getCurrentMarkdown()
            : A.text || "";
        if (md)
          navigator.clipboard
            .writeText(md)
            .then(() => {
              window.toast && toast("Copiado");
            })
            .catch(() => {});
      }
      if (act === "download") {
        if (typeof window.exportMD === "function") window.exportMD();
      }
      if (act === "tts") {
        if (window.ACTIONS && typeof window.ACTIONS.tts === "function")
          window.ACTIONS.tts();
      }
      if (act === "music") {
        e.preventDefault();
        toggleTrack();
      }
      if (act === "track-import") {
        e.preventDefault();
        document.getElementById("tl2-track-file")?.click();
      }
      return;
    }
    if (e.target.closest("#tl2-cockpit")) {
      try {
        window.dispatchEvent(new CustomEvent("kob:cockpit:open"));
      } catch (err) {}
      window.toast && toast("Cockpit sonoro: aguarda Fase 2 (Soneto)");
      return;
    }
    if (e.target.closest("#tl2-title")) {
      const inp = document.getElementById("docTitle");
      if (inp) {
        inp.focus();
        inp.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
  });
  const trackBtn = document.getElementById("tl2-track-toggle");
  const trackFile = document.getElementById("tl2-track-file");
  let trackPlaying = false;
  function paintTrackState(on) {
    trackPlaying = !!on;
    if (trackBtn) {
      trackBtn.classList.toggle("is-playing", trackPlaying);
      trackBtn.setAttribute("aria-pressed", String(trackPlaying));
      trackBtn.textContent = trackPlaying ? "Ⅱ" : "♫";
      trackBtn.title = trackPlaying
        ? "Pausar trilha (TTS e SFX continuam)"
        : "Ligar trilha";
    }
    const cb = document.getElementById("tl2-track");
    if (cb && cb.checked !== trackPlaying) cb.checked = trackPlaying;
  }
  function toggleTrack() {
    try {
      const mpc = window.KOBMPC;
      const isOn =
        mpc && typeof mpc.isPlaying === "function"
          ? mpc.isPlaying()
          : trackPlaying;
      if (isOn) {
        if (mpc && typeof mpc.stop === "function") mpc.stop();
        else window.dispatchEvent(new CustomEvent("kob:track:pause"));
        paintTrackState(false);
        window.toast && window.toast("Trilha pausada · voz e SFX continuam");
      } else {
        if (mpc && typeof mpc.play === "function") {
          Promise.resolve(mpc.play()).then(() =>
            paintTrackState(!!(mpc.isPlaying && mpc.isPlaying())),
          );
        } else {
          window.dispatchEvent(
            new CustomEvent("kob:track:request", {
              detail: { text: A.text, title: A.title, when: "now" },
            }),
          );
          paintTrackState(true);
        }
        window.toast && window.toast("Trilha ativada");
      }
    } catch (err) {
      console.warn("[TL2 track]", err);
      window.toast && window.toast("Não foi possível controlar a trilha");
    }
  }
  window.addEventListener("kob:track:state", (e) =>
    paintTrackState(!!(e.detail && e.detail.playing)),
  );
  window.addEventListener("kob:track:request", () =>
    setTimeout(() => {
      const mpc = window.KOBMPC;
      if (mpc && typeof mpc.isPlaying === "function")
        paintTrackState(mpc.isPlaying());
    }, 180),
  );
  window.addEventListener("kob:track:pause", () => {
    try {
      window.KOBMPC && window.KOBMPC.stop && window.KOBMPC.stop();
    } catch (e) {}
    paintTrackState(false);
  });
  if (trackFile)
    trackFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const data =
          parsed.kit || parsed.project || parsed.track || parsed.data || parsed;
        if (
          !data ||
          !Array.isArray(data.pads) ||
          data.pads.length !== 16 ||
          !data.patterns
        ) {
          throw new Error(
            "Este JSON não parece um projeto de trilha MPC com 16 pads e patterns A/B/C/D.",
          );
        }
        if (!window.KOBMPC || typeof window.KOBMPC.load !== "function") {
          throw new Error(
            "O motor MPC ainda não está pronto. Tente novamente.",
          );
        }
        if (window.KOBMPC.isPlaying && window.KOBMPC.isPlaying())
          window.KOBMPC.stop();
        const ok = window.KOBMPC.load(data);
        if (!ok) throw new Error("O MPC não conseguiu carregar esse JSON.");
        try {
          localStorage.setItem("tl2:track-json", JSON.stringify(data));
        } catch (err) {}
        try {
          localStorage.setItem("tl2:track-name", file.name);
        } catch (err) {}
        if (window.KOBActive)
          window.KOBActive.set(file.name.replace(/\.[^.]+$/, ""), A.text);
        paintTrackState(false);
        window.dispatchEvent(
          new CustomEvent("kob:track:loaded", {
            detail: { name: file.name, bpm: data.bpm || 108 },
          }),
        );
        window.toast && window.toast("Trilha-base importada: " + file.name);
      } catch (err) {
        console.error("[TL2 JSON import]", err);
        window.toast &&
          window.toast(
            "JSON não importado: " + (err.message || "formato inválido"),
          );
      } finally {
        e.target.value = "";
      }
    });
  try {
    const saved = localStorage.getItem("tl2:track-json");
    if (saved) {
      const data = JSON.parse(saved);
      if (data && Array.isArray(data.pads) && data.pads.length === 16) {
        const wait = () => {
          if (window.KOBMPC && typeof window.KOBMPC.load === "function") {
            try {
              window.KOBMPC.load(data);
            } catch (e) {}
          } else setTimeout(wait, 250);
        };
        setTimeout(wait, 300);
      }
    }
  } catch (e) {}
  const MODE_KEY = "tl2:mode";
  let mode = { narrate: false, sfx: false, track: false };
  try {
    Object.assign(mode, JSON.parse(localStorage.getItem(MODE_KEY) || "{}"));
  } catch (e) {}
  const paintMode = () => {
    ["narrate", "sfx", "track"].forEach((k) => {
      const cb = document.getElementById("tl2-" + k);
      if (cb) cb.checked = !!mode[k];
    });
  };
  ["narrate", "sfx", "track"].forEach((k) => {
    const cb = document.getElementById("tl2-" + k);
    if (cb)
      cb.addEventListener("change", () => {
        mode[k] = cb.checked;
        try {
          localStorage.setItem(MODE_KEY, JSON.stringify(mode));
        } catch (e) {}
        window.dispatchEvent(
          new CustomEvent("kob:mode-changed", { detail: { ...mode } }),
        );
        if (k === "track") {
          if (mode.track) toggleTrack();
          else {
            try {
              window.KOBMPC && window.KOBMPC.stop && window.KOBMPC.stop();
            } catch (err) {}
            paintTrackState(false);
          }
        }
      });
  });
  paintMode();
  window.KOBActiveMode = {
    get() {
      return { ...mode };
    },
  };
  paint();
  console.log("[TL2] header 2 + KOBActive prontos");
})();
