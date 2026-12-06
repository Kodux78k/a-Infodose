(() => {
  'use strict';

  // ==========================================
  // 01 · KOBLLUX — DISTRIBUTION PULSE Δ12
  // ==========================================

  const $ = id => document.getElementById(id);
  const cfg = window.DISTRIBUTION_CONFIG;
  const editions = cfg.editions;

  const PULSE = {
    first: 78000,
    second: 39000,
    bonus: 78000,
    cycle: 12,
    welcomeDelay: 1200,
    welcomeDuration: 7800,

    rewards: [
      { duration: 7800,  weight: 20 },
      { duration: 23400, weight: 30 },
      { duration: 39000, weight: 35 },
      { duration: 78000, weight: 15 }
    ]
  };

  // ==========================================
  // 02 · STORAGE
  // ==========================================

  const mem = {};

  const ls = {
    get(k) {
      try {
        return localStorage.getItem(k)
          ?? mem[k]
          ?? null;
      } catch {
        return mem[k] ?? null;
      }
    },

    set(k, v) {
      mem[k] = String(v);

      try {
        localStorage.setItem(k, String(v));
      } catch {}
    },

    del(k) {
      delete mem[k];

      try {
        localStorage.removeItem(k);
      } catch {}
    }
  };

  let active = null;
  let selected = null;
  let identityOnly = false;

  let deadline = 0;
  let tickId = 0;
  let toastId = 0;
  let trialDuration = 0;
  let pending = 0;
  let loadTimeout = 0;

  let frameMode = 'immersive';
  let virtualFull = false;

  const norm = s => s
    .trim()
    .normalize('NFKC')
    .toLocaleLowerCase('pt-BR');

  const name = () =>
    ls.get('di_userName') || '';

  const key = (id, type, user = name()) =>
    `kblx_d35:${encodeURIComponent(norm(user))}:${id}:${type}`;

  const licensed = e =>
    e.access === 'base' ||
    (
      e.enabled &&
      !!name() &&
      ls.get(key(e.id, 'access')) === '1'
    );

  const remaining = e =>
    Math.max(
      0,
      Number(
        ls.get(key(e.id, 'until')) || 0
      ) - Date.now()
    );

  // ==========================================
  // 03 · DETECTAR — HISTÓRICO DO PULSO
  // ==========================================

  function trialAttempts(e, user = name()) {
    const saved = ls.get(
      key(e.id, 'trialCount78', user)
    );

    // Compatibilidade com versões anteriores.
    if (saved === null) {
      return ls.get(
        key(e.id, 'first37', user)
      ) === '1' ? 1 : 0;
    }

    const count = Number(saved);

    return Number.isFinite(count)
      ? Math.max(0, Math.floor(count))
      : 0;
  }

  function formatSeconds(ms) {
    return (ms / 1000).toLocaleString(
      'pt-BR',
      {
        maximumFractionDigits: 1
      }
    );
  }

  function randomReward() {
    const total = PULSE.rewards.reduce(
      (sum, item) => sum + item.weight,
      0
    );

    let roll = Math.random() * total;

    for (const reward of PULSE.rewards) {
      roll -= reward.weight;

      if (roll < 0) {
        return reward.duration;
      }
    }

    return PULSE.rewards[
      PULSE.rewards.length - 1
    ].duration;
  }

  // ==========================================
  // 04 · RODA DE RECOMPENSAS INFINITA
  // ==========================================

  function pulseInfo(e, user = name()) {
    const count = trialAttempts(e, user);
    const step = (count % PULSE.cycle) + 1;

    const rewardKey = key(
      e.id,
      'pulseReward78',
      user
    );

    let reward = null;

    try {
      reward = JSON.parse(
        ls.get(rewardKey) || 'null'
      );
    } catch {}

    let duration;

    if (count === 0) {
      duration = PULSE.first;

    } else if (count === 1) {
      duration = PULSE.second;

    } else if (step === PULSE.cycle) {
      duration = PULSE.bonus;

    } else if (
      reward &&
      reward.count === count &&
      PULSE.rewards.some(
        item => item.duration === reward.duration
      )
    ) {
      duration = reward.duration;

    } else {
      duration = randomReward();
    }

    // Mantém somente a recompensa atual.
    // Não acumula registros infinitos no storage.

    ls.set(
      rewardKey,
      JSON.stringify({
        count,
        duration
      })
    );

    return {
      count,
      step,
      index: step - 1,
      cycle: Math.floor(
        count / PULSE.cycle
      ) + 1,

      duration,
      gift: count === 0,
      bonus: step === PULSE.cycle
    };
  }

  function registerPulse(e) {
    const pulse = pulseInfo(e);

    ls.set(
      key(e.id, 'trialCount78'),
      pulse.count + 1
    );

    ls.set(
      key(e.id, 'first37'),
      '1'
    );

    ls.del(
      key(e.id, 'pulseReward78')
    );

    return pulse;
  }

  // ==========================================
  // 05 · TOAST E PRESENTE DE BOAS-VINDAS
  // ==========================================

  function tell(t, duration = 3600) {
    $('toast').textContent = t;
    $('toast').hidden = false;

    clearTimeout(toastId);

    toastId = setTimeout(() => {
      $('toast').hidden = true;
    }, duration);
  }

  function welcomePulse() {
    const e = editions.find(item =>
      item.trialUrl &&
      !licensed(item) &&
      trialAttempts(item) === 0
    );

    if (!e) return;

    const welcomeKey = key(
      e.id,
      'welcomePulse78'
    );

    if (ls.get(welcomeKey)) return;

    setTimeout(() => {
      if (
        active ||
        $('gate').open ||
        licensed(e) ||
        trialAttempts(e) > 0 ||
        ls.get(welcomeKey)
      ) {
        return;
      }

      ls.set(welcomeKey, '1');

      tell(
        'Seu presente chegou! Ative seus ' +
        formatSeconds(PULSE.first) +
        ' segundos gratuitos.',
        PULSE.welcomeDuration
      );

    }, PULSE.welcomeDelay);
  }

  // ==========================================
  // 06 · INTEGRAR — IDENTIDADE DI
  // ==========================================

  async function identity() {
    const n = name();

    $('identityName').textContent =
      n || 'Visitante';

    $('identityHash').textContent = '';

    if (n && globalThis.crypto?.subtle) {
      try {
        const d = await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(
            'kblx:vao-de-ripa:' + norm(n)
          )
        );

        if (n === name()) {
          $('identityHash').textContent =
            'DI · ' +
            Array.from(new Uint8Array(d))
              .map(x =>
                x.toString(16).padStart(2, '0')
              )
              .join('')
              .slice(0, 12);
        }

      } catch {}
    }
  }

  function safeImg(img, e) {
    img.src =
      e.snapshot || 'assets/icon.svg';

    img.alt = e.snapshot
      ? 'Prévia de ' + e.title
      : e.title;

    img.addEventListener(
      'error',
      () => {
        img.classList.add('fallback');
        img.src = 'assets/icon.svg';
      },
      { once: true }
    );

    if (!e.snapshot) {
      img.classList.add('fallback');
    }
  }

  function el(tag, cls, txt) {
    const x = document.createElement(tag);

    if (cls) {
      x.className = cls;
    }

    if (txt !== undefined) {
      x.textContent = txt;
    }

    return x;
  }

  // ==========================================
  // 07 · CARDS E SINAIS DE PRESENTE
  // ==========================================

  function cardLabel(e) {
    if (licensed(e)) {
      return 'Abrir aplicativo';
    }

    if (remaining(e) > 0) {
      return 'Retomar prévia';
    }

    if (
      e.trialUrl &&
      trialAttempts(e) === 0
    ) {
      return 'Presente · 78s';
    }

    return 'Ativar acesso';
  }

  function render() {
    const cards = $('cards');
    const pills = $('pills');

    cards.replaceChildren();
    pills.replaceChildren();

    editions.forEach(e => {
      const isLicensed = licensed(e);

      const hasGift =
        !isLicensed &&
        !!e.trialUrl &&
        trialAttempts(e) === 0;

      const c = el('article', 'product');
      const photo = el('div', 'product-photo');
      const img = el('img');

      safeImg(img, e);

      c.dataset.gift = String(hasGift);

      photo.append(
        img,
        el(
          'span',
          'tag',

          e.access === 'base'
            ? 'Calculadora'

            : isLicensed
              ? 'Ativado'

              : hasGift
                ? 'Presente · 78s'

                : e.id === 'pro'
                  ? 'Pro · reservado'
                  : 'Design Edition'
        )
      );

      const b = el(
        'div',
        'product-body'
      );

      const btn = el(
        'button',
        'action ' + (
          isLicensed || hasGift
            ? 'primary'
            : 'secondary'
        ),
        cardLabel(e)
      );

      btn.onclick = () => choose(e);

      b.append(
        el('span', 'eyebrow', e.brand),
        el('h3', '', e.title),
        el('p', '', e.description),
        btn
      );

      c.append(photo, b);
      cards.append(c);

      const p = el('article', 'pillCard');
      const thumb = el('img');

      safeImg(thumb, e);

      p.dataset.gift = String(hasGift);

      const openBtn = el(
        'button',
        'action small',

        isLicensed
          ? 'Abrir'

          : remaining(e) > 0
            ? 'Retomar'

            : hasGift
              ? '78s grátis'
              : 'Ativar'
      );

      openBtn.onclick = () => choose(e);

      thumb.addEventListener(
        'click',
        () => choose(e)
      );

      p.append(
        thumb,
        el('strong', '', e.short),
        openBtn
      );

      pills.append(p);
    });
  }

  function choose(e) {
    if (licensed(e)) {
      open(e, false);
      return;
    }

    if (
      remaining(e) > 0 &&
      e.trialUrl
    ) {
      open(e, true);
      return;
    }

    showGate(e);
  }

  // ==========================================
  // 08 · BOTÃO DINÂMICO DO PULSO
  // ==========================================

  function updateTrialButton(e = selected) {
    const btn = $('trialBtn');

    btn.disabled = false;

    if (!e || !e.trialUrl) {
      btn.textContent = 'Experimentar';
      return;
    }

    const user =
      $('userName').value.trim().slice(0, 64) ||
      name();

    const pulse = pulseInfo(e, user);

    const left = Math.max(
      0,
      Number(
        ls.get(
          key(e.id, 'until', user)
        ) || 0
      ) - Date.now()
    );

    btn.dataset.pulse = String(pulse.step);
    btn.dataset.cycle = String(pulse.cycle);
    btn.dataset.duration = String(pulse.duration);
    btn.dataset.gift = String(pulse.gift);
    btn.dataset.bonus = String(pulse.bonus);

    btn.title =
      `Pulso ${pulse.step}/${PULSE.cycle}` +
      ` · Ciclo ${pulse.cycle}`;

    if (left > 0) {
      btn.textContent =
        `Retomar · ${formatSeconds(left)}s`;

      return;
    }

    if (pulse.gift) {
      btn.textContent =
        `Ativar presente · ${formatSeconds(pulse.duration)}s`;

    } else if (pulse.bonus) {
      btn.textContent =
        `Pulso especial · ${formatSeconds(pulse.duration)}s`;

    } else {
      btn.textContent =
        `Experimentar · ${formatSeconds(pulse.duration)}s`;
    }
  }

  // ==========================================
  // 09 · EXPANDIR — GATE DE ACESSO
  // ==========================================

  function showGate(e) {
    selected = e;
    identityOnly = !e;

    $('gateTitle').textContent =
      e ? e.title : 'Sua identidade DI';

    const hasGift =
      !!e &&
      !!e.trialUrl &&
      trialAttempts(e) === 0;

    $('gateText').textContent = e
      ? (
        hasGift
          ? 'Seu primeiro Pulso é por nossa conta. Conheça a edição gratuitamente por 78 segundos.'
          : 'Continue experimentando ou informe sua chave de acesso.'
      )
      : 'Seu nome identifica seus acessos neste navegador.';

    $('gateLabel').textContent = e
      ? (
        hasGift
          ? 'Seu presente de boas-vindas'
          : 'Acesso ao produto'
      )
      : 'DI · Identidade local';

    $('userName').value = name();
    $('code').value = '';

    updateTrialButton(e);

    $('codeLabel').hidden = !e;
    $('code').disabled = !e;

    $('trialBtn').hidden =
      !e || !e.trialUrl;

    $('buyLink').hidden = !e;

    $('activate').textContent = e
      ? 'Ativar e abrir'
      : 'Salvar nome';

    $('gateNote').textContent = e
      ? (
        e.enabled
          ? 'Experimente quantas vezes quiser. Código demonstrativo; não comprova pagamento.'
          : 'A edição comercial não está neste pacote. A prévia é da Design Edition.'
      )
      : 'O identificador não é uma autenticação.';

    $('gateStatus').textContent = '';
    $('gateStatus').className = 'status';

    if (e) {
      const msg =
        `Olá! Quero saber como adquirir ${e.title}.`;

      const phone = String(
        cfg.whatsapp || ''
      ).replace(/\D/g, '');

      $('buyLink').href =
        'https://wa.me/' +
        phone +
        '?text=' +
        encodeURIComponent(msg);
    }

    if (!$('gate').open) {
      $('gate').showModal();
    }
  }

  function error(t) {
    $('gateStatus').textContent = t;
    $('gateStatus').className = 'status error';
  }

  function saveName() {
    const n = $('userName')
      .value
      .trim()
      .slice(0, 64);

    if (!n) {
      error('Informe seu nome.');
      return false;
    }

    ls.set('di_userName', n);

    identity();
    render();

    return true;
  }

  function startTrial(
    e,
    duration,
    first = false
  ) {
    if (!e?.trialUrl) {
      error('Prévia indisponível.');
      return;
    }

    const end = Number(
      ls.get(
        key(e.id, 'until')
      ) || 0
    );

    $('gate').close();

    if (end > Date.now()) {
      open(e, true);
      return;
    }

    open(e, true, {
      duration,
      first
    });
  }

  $('userName').addEventListener(
    'input',
    () => updateTrialButton()
  );

  $('gateForm').addEventListener(
    'submit',
    ev => {
      ev.preventDefault();

      if (!saveName()) return;

      if (identityOnly) {
        $('gate').close();
        return;
      }

      const e = selected;

      if (!e) return;

      const c = $('code')
        .value
        .trim()
        .toLocaleLowerCase('pt-BR')
        .replace(/[\s-]/g, '');

      // Chaves especiais originais.

      if (
        ['78', '39', 'feeling'].includes(c)
      ) {
        startTrial(
          e,

          c === '78'
            ? 78000

            : c === '39'
              ? 234000
              : 7800
        );

        return;
      }

      if (!e.enabled) {
        error(
          'A edição Pro será liberada após confirmação do acesso.'
        );

        return;
      }

      if (c !== e.code) {
        error(
          'Chave incorreta. Confira e tente novamente.'
        );

        return;
      }

      ls.set(
        key(e.id, 'access'),
        '1'
      );

      $('gate').close();

      render();
      open(e, false);
    }
  );

  // Experimentação ilimitada.

  $('trialBtn').onclick = ev => {
    ev.preventDefault();

    if (
      $('userName').value.trim() &&
      !saveName()
    ) {
      return;
    }

    const e = selected;

    if (!e) return;

    const pulse = pulseInfo(e);

    startTrial(
      e,
      pulse.duration,
      true
    );
  };

  $('editIdentity').onclick =
    () => showGate(null);

  $('gateClose').onclick =
    () => $('gate').close();

  // ==========================================
  // 10 · SESSION VIEWER
  // ==========================================

  const frame = $('frame');
  const viewer = $('viewer');
  const top = $('top');

  const defaultSandbox =
    frame.getAttribute('sandbox');

  function head(hidden) {
    viewer.dataset.headHidden =
      String(hidden);

    $('sessionHandle').setAttribute(
      'aria-expanded',
      String(!hidden)
    );

    $('viewerHead').inert = hidden;
  }

  function homeHead(hidden) {
    top.classList.toggle(
      'hide',
      hidden
    );

    $('homeHandle').hidden = !hidden;

    top.inert =
      hidden || !!active;
  }

  function sendFrame(type, extra = {}) {
    if (!active) return;

    try {
      const u = new URL(
        frame.src,
        location.href
      );

      frame.contentWindow.postMessage(
        {
          kblx37: true,
          type,
          ...extra
        },

        u.origin === 'null'
          ? '*'
          : u.origin
      );

    } catch {}
  }

  function setDensity(mode, notify = true) {
    frameMode = mode === 'compact'
      ? 'compact'
      : 'immersive';

    viewer.dataset.compact =
      String(frameMode === 'compact');

    $('viewDensity').textContent =
      frameMode === 'compact'
        ? '⤢'
        : '⤡';

    $('viewDensity').setAttribute(
      'aria-pressed',
      String(frameMode === 'compact')
    );

    if (notify) {
      sendFrame('density', {
        mode: frameMode
      });
    }
  }

  // ==========================================
  // 11 · TIMER E PROGRESS BAR ORIGINAL
  // ==========================================

  function refreshTimer() {
    if (!deadline) return;

    const ms = Math.max(
      0,
      deadline - Date.now()
    );

    const progress = $('progress');

    const ratio = trialDuration > 0
      ? Math.min(1, ms / trialDuration)
      : 0;

    $('timeLeft').textContent =
      (ms / 1000).toLocaleString(
        'pt-BR',
        {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1
        }
      ) + ' s · Pulso';

    progress.value = ms;

    progress.style.setProperty(
      '--pulse-progress',
      `${ratio * 100}%`
    );

    progress.dataset.state =
      ratio <= 0.15
        ? 'ending'

        : ratio <= 0.39
          ? 'warning'
          : 'active';

    if (ms <= 0) {
      const old = active;

      if (old) {
        ls.del(
          key(old.id, 'until')
        );
      }

      closeViewer();

      if (old) {
        const next = pulseInfo(old);

        tell(
          next.bonus
            ? 'Pulso especial desbloqueado! 78 segundos.'
            : `Seu próximo Pulso está disponível: ${formatSeconds(next.duration)}s.`,

          5000
        );

        showGate(old);
      }
    }
  }

  function startClock() {
    if (!pending || !active) return;

    const spec = pending;

    pending = 0;

    clearTimeout(loadTimeout);
    clearInterval(tickId);

    trialDuration = spec.duration;
    deadline = Date.now() + trialDuration;

    ls.set(
      key(active.id, 'until'),
      deadline
    );

    ls.set(
      key(active.id, 'duration37'),
      trialDuration
    );

    // Só registra após iniciar a prévia.

    if (spec.first) {
      const pulse = registerPulse(active);

      viewer.dataset.pulse =
        String(pulse.step);

      viewer.dataset.cycle =
        String(pulse.cycle);

      viewer.dataset.gift =
        String(pulse.gift);

      viewer.dataset.bonus =
        String(pulse.bonus);
    }

    $('progress').max = trialDuration;
    $('progress').value = trialDuration;

    refreshTimer();

    if (active) {
      tickId = setInterval(
        refreshTimer,
        100
      );
    }
  }

  // ==========================================
  // 12 · MÍDIA DA SESSION
  // ==========================================

  function mediaSetup() {
    const m = cfg.sessionMedia || {};
    const box = $('sessionMedia');

    box.replaceChildren();
    box.hidden = true;

    if (!m.url) return;

    try {
      const u = new URL(
        m.url,
        location.href
      );

      if (
        !['http:', 'https:', 'file:']
          .includes(u.protocol)
      ) {
        return;
      }

      const node = document.createElement(
        m.type === 'video'
          ? 'video'
          : 'audio'
      );

      node.src = u.href;
      node.controls = true;
      node.preload = 'none';
      node.loop = !!m.loop;

      if (node.tagName === 'VIDEO') {
        node.playsInline = true;
      }

      box.append(node);
      box.hidden = false;

    } catch {}
  }

  // ==========================================
  // 13 · ABERTURA DO VIEWER
  // ==========================================

  function open(e, trial, spec = null) {
    if (
      trial &&
      !spec &&
      remaining(e) <= 0
    ) {
      showGate(e);
      return;
    }

    const url = trial
      ? e.trialUrl
      : e.url;

    if (!url) {
      showGate(e);
      return;
    }

    active = e;
    pending = spec || 0;

    deadline = trial && !spec
      ? Number(
        ls.get(key(e.id, 'until'))
      )
      : 0;

    trialDuration = trial
      ? (
        spec?.duration ||
        Number(
          ls.get(
            key(e.id, 'duration37')
          )
        ) ||
        PULSE.first
      )
      : 0;

    $('viewerTitle').textContent =
      trial && !e.enabled
        ? e.title + ' · prévia Design'
        : e.title;

    viewer.hidden = false;

    $('home').inert = true;

    homeHead(false);

    document.body.style.overflow =
      'hidden';

    virtualFull = false;

    head(false);

    setDensity(
      document.body.classList.contains('compact')
        ? 'compact'
        : 'immersive',

      false
    );

    $('timer').hidden = !trial;

    clearInterval(tickId);
    clearTimeout(loadTimeout);

    // Preserva o sandbox original.
    // Remove downloads somente na prévia.

    if (trial) {
      frame.setAttribute(
        'sandbox',

        (defaultSandbox || '')
          .split(/\s+/)
          .filter(
            token => token !== 'allow-downloads'
          )
          .join(' ')
      );

    } else if (defaultSandbox !== null) {
      frame.setAttribute(
        'sandbox',
        defaultSandbox
      );

    } else {
      frame.removeAttribute('sandbox');
    }

    const u = new URL(
      url,
      location.href
    );

    if (trial) {
      u.searchParams.set(
        'kblxTrial',
        '1'
      );
    }

    frame.src = u.href;

    mediaSetup();

    if (trial) {
      $('progress').max = trialDuration;

      $('progress').value = spec
        ? trialDuration
        : remaining(e);

      if (spec) {
        $('timeLeft').textContent =
          'Preparando sua prévia…';

        loadTimeout = setTimeout(() => {
          if (pending && active) {
            const old = active;

            closeViewer();

            tell(
              'Não foi possível carregar a prévia.'
            );

            showGate(old);
          }

        }, 12000);

      } else {
        refreshTimer();

        if (active) {
          tickId = setInterval(
            refreshTimer,
            100
          );
        }
      }
    }
  }

  // ==========================================
  // 14 · ENCERRAMENTO DO VIEWER
  // ==========================================

  function closeViewer() {
    clearInterval(tickId);
    clearTimeout(loadTimeout);

    tickId = 0;
    pending = 0;
    active = null;
    deadline = 0;

    frame.src = 'about:blank';

    viewer.hidden = true;

    delete viewer.dataset.pulse;
    delete viewer.dataset.cycle;
    delete viewer.dataset.gift;
    delete viewer.dataset.bonus;

    head(false);

    virtualFull = false;

    $('home').inert = false;

    homeHead(false);

    document.body.style.overflow = '';

    $('sessionMedia').replaceChildren();
    $('sessionMedia').hidden = true;

    if (document.fullscreenElement) {
      document.exitFullscreen()
        .catch(() => {});
    }

    render();
  }

  // ==========================================
  // 15 · COMUNICAÇÃO COM IFRAME
  // ==========================================

  frame.addEventListener('load', () => {
    if (!active) return;

    sendFrame('density', {
      mode: frameMode
    });

    if (pending) {
      try {
        if (
          frame.contentWindow.location.href ===
          'about:blank'
        ) {
          return;
        }

      } catch {}

      startClock();
    }
  });

  window.addEventListener('message', ev => {
    if (
      !active ||
      ev.source !== frame.contentWindow ||
      !ev.data?.kblx37
    ) {
      return;
    }

    const origin = new URL(
      frame.src,
      location.href
    ).origin;

    if (ev.origin !== origin) return;

    const d = ev.data;

    if (d.type === 'ready') {
      sendFrame('density', {
        mode: frameMode
      });

      if (pending) {
        startClock();
      }

    } else if (
      d.type === 'scroll' &&
      !virtualFull
    ) {
      if (d.y <= 0 || d.delta < -7) {
        head(false);

      } else if (
        d.y > 55 &&
        d.delta > 7
      ) {
        head(true);
      }

    } else if (
      d.type === 'density' &&
      ['compact', 'immersive'].includes(d.mode)
    ) {
      setDensity(d.mode, false);

    } else if (d.type === 'notice') {
      tell(d.text);
    }
  });

  // ==========================================
  // 16 · CONTROLES E EVENTOS
  // ==========================================

  $('back').onclick = closeViewer;

  $('sessionHandle').onclick = () => {
    virtualFull = false;
    head(false);
  };

  $('homeHandle').onclick =
    () => homeHead(false);

  document.addEventListener(
    'visibilitychange',
    () => {
      if (active && deadline) {
        refreshTimer();
      }
    }
  );

  window.addEventListener(
    'pageshow',
    () => {
      if (active && deadline) {
        refreshTimer();
      }
    }
  );

  $('full').onclick = () => {
    virtualFull = true;
    head(true);
  };

  $('viewDensity').onclick = () => {
    setDensity(
      frameMode === 'compact'
        ? 'immersive'
        : 'compact'
    );
  };

  $('avatar37').onclick =
    () => showGate(null);

  // ==========================================
  // 17 · TEMAS E DENSIDADE
  // ==========================================

  const themes = [
    'day',
    'night',
    'sunset'
  ];

  function setTheme(t) {
    document.documentElement.dataset.theme = t;

    ls.set(
      'di_themeMode',
      t
    );

    $('theme').title = 'Tema: ' + t;

    const meta = document.querySelector(
      'meta[name=theme-color]'
    );

    if (meta) {
      meta.content =
        t === 'day'
          ? '#f7f4ed'

          : t === 'night'
            ? '#171411'
            : '#25191e';
    }
  }

  setTheme(
    themes.includes(
      ls.get('di_themeMode')
    )
      ? ls.get('di_themeMode')
      : 'day'
  );

  $('theme').onclick = () => {
    const index = themes.indexOf(
      document.documentElement.dataset.theme
    );

    setTheme(
      themes[
        (index + 1) % themes.length
      ]
    );
  };

  document.body.classList.toggle(
    'compact',

    ls.get('kblx_d35_density') === 'compact'
  );

  $('density').onclick = () => {
    const compact =
      document.body.classList.toggle('compact');

    ls.set(
      'kblx_d35_density',

      compact
        ? 'compact'
        : 'immersive'
    );
  };

  let prev = window.scrollY;

  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;

      if (
        y !== 0 &&
        Math.abs(y - prev) < 8
      ) {
        return;
      }

      if (!active) {
        homeHead(
          y > 90 &&
          y > prev
        );
      }

      prev = y;
    },
    { passive: true }
  );

  // ==========================================
  // Δ7 · SELAR — INICIALIZAÇÃO
  // ==========================================

  identity();
  render();
  welcomePulse();

})();