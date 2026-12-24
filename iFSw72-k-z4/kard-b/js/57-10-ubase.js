


  /* ─ Chave: 'u_base_value'
   ─ Valor: número em px (ex.: 14, 10.5)
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const LS_KEY = 'u_base_value';
  const ROOT = document.documentElement;

  /* ─────────── 1) RESTAURA ANTES DO PRIMEIRO PAINT ───────────
     Roda o mais cedo possível. Se houver valor salvo, aplica
     inline (sobrescreve o clamp). Se não, remove inline (clamp age). */
  function restore() {
    let v = null;
    try { v = localStorage.getItem(LS_KEY); } catch (_) {}
    if (v != null && v !== '' && !Number.isNaN(parseFloat(v))) {
      ROOT.style.setProperty('--u-base', parseFloat(v) + 'px');
    } else {
      ROOT.style.removeProperty('--u-base');
    }
  }

  /* ─────────── 2) SALVA O VALOR ATUAL DO SLIDER ─────────── */
  function save(value) {
    const v = (value != null ? value : readSlider());
    if (v == null || Number.isNaN(v)) return;
    try { localStorage.setItem(LS_KEY, String(v)); } catch (_) {}
  }

  function readSlider() {
    const input = document.querySelector('.scale-slider');
    if (!input) return null;
    const v = parseFloat(input.value);
    return Number.isNaN(v) ? null : v;
  }

  /* ─────────── 3) SINCRONIZA O SLIDER COM O VALOR SALVO ───────────
     Se restauramos `14px`, o slider precisa mostrar 14 (não 10).
     Isso roda quando o slider já existe no DOM. */
  function syncSliderToRestored() {
    const input = document.querySelector('.scale-slider');
    if (!input) return;
    let v = null;
    try { v = localStorage.getItem(LS_KEY); } catch (_) {}
    if (v != null && v !== '' && !Number.isNaN(parseFloat(v))) {
      input.value = String(parseFloat(v));
    }
    /* liga listeners de salvamento */
    if (input.dataset.ubaseWired === '1') return;
    input.dataset.ubaseWired = '1';
    input.addEventListener('input', function () { save(this.value); });
    input.addEventListener('change', function () { save(this.value); });
    /* duplo clique = reset para o clamp */
    input.addEventListener('dblclick', function () {
      try { localStorage.removeItem(LS_KEY); } catch (_) {}
      ROOT.style.removeProperty('--u-base');
      /* re-sincroniza o slider com o valor efetivo do clamp */
      requestAnimationFrame(() => {
        const effective = parseFloat(getComputedStyle(ROOT).getPropertyValue('--u-base'));
        if (!Number.isNaN(effective)) this.value = String(effective);
      });
    });
  }

  /* ─────────── 4) BOOT ─────────── */
  /* Restaura IMEDIATAMENTE (o <script> já está no fim do body,
     então a página está parseada — dá pra aplicar antes do primeiro paint). */
  restore();

  /* Sincroniza o slider + listeners quando o DOM estiver pronto.
     Como o <script> está no fim do body, o DOM já existe; mas
     garantimos via rAF para evitar corrida com o core. */
  requestAnimationFrame(() => {
    syncSliderToRestored();
    save(); // se estiver vazio e o slider estiver em 10, salva 10 (opcional, idempotente)
  });

  /* Rede de segurança: salva no unload / aba escondida */
  window.addEventListener('beforeunload', () => save());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') save();
  });

  /* API mínima (opcional, útil no console) */
  window.UBaseStore = {
    get() { try { return parseFloat(localStorage.getItem(LS_KEY)); } catch (_) { return NaN; } },
    set(v) { save(v); ROOT.style.setProperty('--u-base', parseFloat(v) + 'px'); syncSliderToRestored(); },
    clear() {
      try { localStorage.removeItem(LS_KEY); } catch (_) {}
      ROOT.style.removeProperty('--u-base');
    }
  };
})();



