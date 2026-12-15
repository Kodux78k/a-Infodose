

/* 14-theme */
(()=>{
"use strict";
const ROOT=document.documentElement;const BODY=document.body;const THEME_DOT=document.getElementById("theme-dot");const META_COLOR=document.getElementById("metaThemeColor");
  const STORAGE_KEY = "dual-theme";
  const DI_STORAGE_KEY = "di_themeMode";
  const MODES = ["night", "day", "sunset"];

  const THEME_META = {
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

  function normalizeTheme(theme) {
    if (theme === "light") return "day";
    if (theme === "dark") return "night";
    return MODES.includes(theme) ? theme : "night";
  }

  function applyTheme(theme) {
    const nextTheme = normalizeTheme(theme);
    const meta = THEME_META[nextTheme];

    ROOT.dataset.theme = nextTheme;
    if (BODY) BODY.dataset.mode = nextTheme;

    if (META_COLOR) META_COLOR.setAttribute("content", meta.metaColor);

  if (THEME_DOT) {
      THEME_DOT.innerHTML = meta.svg;
      THEME_DOT.setAttribute("title", "Tema: " + meta.label + " (toque para alternar)");
      THEME_DOT.setAttribute("aria-label", "Tema atual: " + meta.label);
    }

    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
      localStorage.setItem(DI_STORAGE_KEY, nextTheme);
    } catch (_) {}

    if (window.KOBBus && typeof window.KOBBus.broadcastTheme === "function") {
      window.KOBBus.broadcastTheme(nextTheme);
    }

    window.dispatchEvent(new CustomEvent("dual:theme-change", { detail: { theme: nextTheme, mode: nextTheme, meta } }));
  }

  function getInitialTheme() {
    try {
      const saved = localStorage.getItem(DI_STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeTheme(saved);
    } catch (_) {}
    return "night";
  }

  window.DualTheme = {
    modes: MODES,
    set(theme) { applyTheme(theme); },
    toggle() {
      const current = normalizeTheme(ROOT.dataset.theme);
      const nextIndex = (MODES.indexOf(current) + 1) % MODES.length;
      applyTheme(MODES[nextIndex]);
    },
    get() { return normalizeTheme(ROOT.dataset.theme); }
  };

  document.getElementById('theme-dot2')?.addEventListener('click', () => window.DualTheme.toggle());
  if (THEME_DOT) {
    THEME_DOT.addEventListener("click", event => {
      event.stopPropagation();
      DualTheme.toggle();
    });
  }


applyTheme(getInitialTheme());
})();


