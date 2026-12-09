

/* 15-header */
(()=>{
"use strict";
const HEADER=document.getElementById("main-header");const MAIN=document.getElementById("main-content");
  if (HEADER && MAIN) {
    HEADER.addEventListener("click", event => {
      if (event.target.closest("#tts-dot, #theme-dot, #sfx-dot, .top-actions")) return;
      MAIN.classList.toggle("hidden");
      const collapsed = MAIN.classList.contains("hidden");
      HEADER.classList.toggle("is-collapsed", collapsed);
      window.dispatchEvent(new CustomEvent("dual:content-collapse", { detail: { collapsed } }));
    });
  }

  /* ═══════════════════════════════════════════════════════
     5. SMART HEADER
  ═══════════════════════════════════════════════════════ */
  let lastScrollY = window.scrollY;
  let ticking = false;
  const SCROLL_THRESHOLD = 8;

  function updateHeader() {
    if (!HEADER || document.body.classList.contains('has-maximized')) {lastScrollY=window.scrollY;ticking=false;return;}
    const currentScrollY = window.scrollY;
    if (currentScrollY <= 10) {
      HEADER.classList.remove("header-hidden");
      HEADER.classList.add("header-visible");
      lastScrollY = currentScrollY;
      ticking = false;
      return;
    }
    if (currentScrollY > lastScrollY + SCROLL_THRESHOLD) {
      HEADER.classList.remove("header-visible");
      HEADER.classList.add("header-hidden");
    } else if (currentScrollY < lastScrollY - SCROLL_THRESHOLD) {
      HEADER.classList.remove("header-hidden");
      HEADER.classList.add("header-visible");
    }
    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });



})();


