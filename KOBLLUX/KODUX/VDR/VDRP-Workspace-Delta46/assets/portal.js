/* KOBLLUX · Banco de Pulso Δ7 — portal local */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const cfg = window.DISTRIBUTION_CONFIG;
  const editions = cfg.editions;
  const fullMode = document.documentElement.dataset.access === 'full';
  const PULSE = Object.freeze({
    gift: 78000,
    minimum: 7800,
    cap: 78000,
    rate: 0.05,
    idle: 15000,
    checkpoint: 1000
  });

  const mem = new Map();
  const ls = {
    get(k) {
      try { return localStorage.getItem(k) ?? mem.get(k) ?? null; }
      catch { return mem.get(k) ?? null; }
    },
    set(k, v) {
      mem.set(k, String(v));
      try { localStorage.setItem(k, String(v)); } catch {}
    }
  };
  const norm = s => s.trim().normalize('NFKC').toLocaleLowerCase('pt-BR');
  const name = () => ls.get('di_userName') || '';
  const key = (id, type, user = name()) =>
    `kblx_d35:${encodeURIComponent(norm(user))}:${id}:${type}`;
  const number = (k, fallback = 0) => {
    const raw = ls.get(k);
    const n = Number(raw);
    return raw !== null && Number.isFinite(n) ? Math.max(0, n) : fallback;
  };
  const licensed = (e, user = name()) => !!e && e.enabled && (fullMode || (!!user &&
    ls.get(key(e.id, 'access', user)) === '1')); 
  const visible = (e, user = name()) => {
    const i = editions.indexOf(e);
    return i >= 0 && (fullMode || e.id === 'ifsw' || editions.slice(0, i).filter(item => item.id !== 'ifsw').every(item => licensed(item, user))); 
  };
  const nextEdition = e => {
    const sequence = editions.filter(item => item.id !== 'ifsw');
    const i = sequence.indexOf(e);
    return i < 0 ? null : sequence[i + 1];
  };
  const balance = (e, user = name()) => e.id === 'base' ? 0 : Math.min(PULSE.cap,
    number(key(e.id, 'bankDelta7', user), e.id === 'base' ? 0 : PULSE.gift));
  const setBalance = (e, value, user = name()) => ls.set(
    key(e.id, 'bankDelta7', user), Math.max(0, Math.min(PULSE.cap, value)));
  const attempts = (e, user = name()) => number(key(e.id, 'symAttempts', user),
    ls.get(key(e.id, 'bankStartedDelta7', user)) === '1' ? 1 : 0);
  const duration = (e, user = name()) => Math.max(PULSE.minimum, balance(e, user));
  const liked = (e, user = name()) => ls.get(key(e.id, 'symLike', user)) === '1';
  let inline = null;
  function finishCredit(e, user, elapsed, initial) {
    setBalance(e, initial - elapsed, user);
  }
  function secondGift(e, user) {
    if (e.id !== 'base' && attempts(e, user) === 1 && !ls.get(key(e.id, 'symSecond', user))) {
      setBalance(e, Math.max(balance(e, user), 39000), user);
      ls.set(key(e.id, 'symSecond', user), '1');
    }
  }
  function recordStart(e, user) {
    ls.set(key(e.id, 'symAttempts', user), attempts(e, user) + 1);
    ls.set(key(e.id, 'bankStartedDelta7', user), '1');
  }
  function closeInline(repaint = true) {
    if (!inline) return;
    const x = inline;
    inline = null;
    x.photo.style.removeProperty('--session-width');
    x.photo.style.removeProperty('--session-height');
    cancelAnimationFrame(x.raf);
    clearTimeout(x.timeout);
    if (x.started && !x.fullAccess) {
      finishCredit(x.e, x.user, Math.min(x.duration, Math.max(0, Date.now() - x.started)), x.initial);
      secondGift(x.e, x.user);
    }
    if (x.fullAccess) earnInline(x);
    x.photo.classList.remove('sym-expanded','sym-playing');
    delete x.photo.dataset.headHidden;
    delete x.photo.dataset.compact;
    document.body.classList.remove('card-preview-expanded');
    x.frame.remove();
    if (repaint) render();
  }
  function playInline(e, photo) {
    if (!visible(e) || !(licensed(e) ? e.url : e.trialUrl)) return;
    if (inline) {
      closeInline();
      photo = Array.from($('cards').querySelectorAll('.product')).find(card => card.dataset.edition === e.id)?.querySelector('.product-photo');
      if (!photo) return;
    }
    const user = name();
    const fullAccess = licensed(e);
    const f = el('iframe', 'sym-frame');
    f.setAttribute('allow', 'clipboard-write; fullscreen');
    f.id = 'card-preview-' + e.id;
    f.title = 'Prévia interativa de ' + e.title;
    f.setAttribute('sandbox', fullAccess ? (defaultSandbox || 'allow-scripts allow-same-origin allow-forms') : 'allow-scripts allow-same-origin allow-forms');
    f.referrerPolicy = 'no-referrer';
    const token = globalThis.crypto?.randomUUID?.() || String(Math.random());
    const u = new URL(fullAccess ? e.url : e.trialUrl, location.href);
    if (!fullAccess) u.searchParams.set('kblxTrial', '1');
    u.searchParams.set('kblxSession', token);
    const x = inline = {mode:document.body.classList.contains('compact') ? 'compact' : 'immersive', e, user, frame:f, token, initial:balance(e,user), duration:duration(e,user), started:0, raf:0, fullAccess, lastActivity:0, lastEarn:0, photo};
    const controls = el('header','sym-inline-controls');
    const meter = el('progress'); meter.max=x.duration; meter.value=x.duration;
    meter.setAttribute('aria-label','Tempo restante');
    const track=el('div','sym-progress-track');
    const fill=el('div','sym-progress-fill');
    track.append(meter,fill);
    const clock = el('span','','Carregando…');
    const stop = el('button','card-icon sym-close','×');
    stop.type = 'button';
    stop.title = 'Fechar aplicativo';
    stop.setAttribute('aria-label','Fechar aplicativo');
    stop.onclick = () => closeInline();
    const expand = el('button','card-icon sym-expand','⛶');
    expand.type = 'button';
    expand.setAttribute('aria-label','Expandir prévia');
    const pull = el('button', 'inline-handle d45-handle', '');
    pull.type = 'button';
    pull.setAttribute('aria-label', 'Mostrar controles da sessão');
    const setHead = hidden => {
      photo.dataset.headHidden = String(hidden);
      controls.inert = hidden;
      pull.hidden = !hidden;
      pull.setAttribute('aria-expanded', String(!hidden));
    };
    const density = el('button', 'card-icon sym-density', '⤡');
    density.type = 'button';
    density.setAttribute('aria-label', 'Alternar compacto / imersivo');
    function inlineDensity(mode, notify = true) {
      x.mode = mode === 'compact' ? 'compact' : 'immersive';
      photo.dataset.compact = String(x.mode === 'compact');
      density.textContent = x.mode === 'compact' ? '⤢' : '⤡';
      density.setAttribute('aria-pressed', String(x.mode === 'compact'));
      if (notify && x.started) f.contentWindow.postMessage({kblx37:true,type:'density',mode:x.mode}, u.origin === 'null' ? '*' : u.origin);
    }
    x.setHead = setHead;
    x.setDensity = inlineDensity;
    bindPull(pull, () => setHead(false));
    const collapse = el('button', 'card-icon sym-collapse', '⌃');
    collapse.type = 'button';
    collapse.setAttribute('aria-label', 'Recolher cabeçalho');
    collapse.onclick = () => setHead(true);
    const setExpanded = (on) => {
      photo.classList.toggle('sym-expanded', on);
      document.body.classList.toggle('card-preview-expanded', on);
      expand.textContent = on ? '⤡' : '⛶';
      expand.setAttribute('aria-label', on ? 'Voltar ao card' : 'Expandir prévia');
      setHead(on && x.mode === 'immersive');
    };
    expand.onclick = () => setExpanded(!photo.classList.contains('sym-expanded'));
    track.hidden = fullAccess;
    const caption = el('strong', 'sym-session-title', e.short || e.title);
    density.onclick = () => { inlineDensity(x.mode === 'compact' ? 'immersive' : 'compact'); setHead(x.mode === 'immersive' && photo.classList.contains('sym-expanded')); };
    controls.append(caption, clock, track, density, expand, collapse, stop);
    const handle = el('button', 'session-resize');
    handle.type = 'button';
    handle.setAttribute('aria-label', 'Redimensionar janela');
    handle.title = 'Arraste para redimensionar; duplo toque para expandir';
    photo.replaceChildren(controls, pull, f, handle);
    inlineDensity(x.mode, false);
    setHead(false);
    photo.classList.add('sym-playing');
    bindResize(handle, photo, {
      expanded: () => photo.classList.contains('sym-expanded'),
      restore: () => setExpanded(false),
      toggle: () => setExpanded(!photo.classList.contains('sym-expanded')),
      maxWidth: () => photo.parentElement.clientWidth
    });
    x.tick = function tick() {
      if (inline !== x) return;
      if (x.fullAccess) {
        earnInline(x);
        if (clock.textContent !== 'Ativado') clock.textContent = 'Ativado';
        x.raf = requestAnimationFrame(tick);
        return;
      }
      const elapsed = Math.min(x.duration, Math.max(0, Date.now()-x.started));
      meter.value=x.duration-elapsed;
      fill.style.transform='scaleX('+Math.max(0,1-elapsed/x.duration)+')';
      if(!x.lastSave || Date.now()-x.lastSave>=1000){finishCredit(x.e,x.user,elapsed,x.initial);x.lastSave=Date.now();}
      const label = seconds(x.duration-elapsed)+'s';
      if (clock.textContent !== label) clock.textContent = label;
      if (elapsed>=x.duration) { closeInline(); showGate(e); tell('Prévia concluída. Ative a edição ou experimente novamente.'); return; }
      x.raf=requestAnimationFrame(tick);
    };
    f.src=u.href;
    x.timeout=setTimeout(()=>{if(inline===x&&!x.started){closeInline();tell('Prévia indisponível. Tente novamente.');}},12000);
  }
  window.addEventListener('message', ev => {
    const x=inline;
    if (!x || ev.source!==x.frame.contentWindow || ev.origin!==new URL(x.frame.src).origin || !ev.data?.kblx37 || ev.data.token!==x.token) return;
    if(ev.data.type==='ready'&&!x.started){clearTimeout(x.timeout);x.started=Date.now();if (!x.fullAccess) recordStart(x.e,x.user); x.lastEarn=Date.now();x.setDensity(x.mode);x.tick();}
    if(ev.data.type==='density' && ['compact','immersive'].includes(ev.data.mode)) x.setDensity(ev.data.mode,false);
    if(ev.data.type==='activity' && x.fullAccess && !document.hidden){earnInline(x);x.lastActivity=Date.now();}
  });
  window.addEventListener('message', ev => {
    if (ev.data?.type !== 'ALMAS_HOME') return;
    if (inline?.e.id === 'ifsw' && ev.source === inline.frame.contentWindow && ev.origin === new URL(inline.frame.src).origin) closeInline();
    else if (active?.id === 'ifsw' && ev.source === frame.contentWindow && ev.origin === new URL(frame.src).origin) closeViewer();
  });
  function earnInline(x) {
    if (!x.started || !x.fullAccess) return;
    const now = Date.now();
    if (now - x.lastEarn < 1000) return;
    const elapsed = document.hidden || !x.lastActivity ? 0 : Math.max(0, Math.min(2000, Math.min(now,x.lastActivity + PULSE.idle)-x.lastEarn));
    x.lastEarn = now;
    if (!elapsed) return;
    const k = key(x.e.id,'activeUseDelta7',x.user);
    ls.set(k,number(k)+elapsed);
    const next=nextEdition(x.e);
    if(next && !licensed(next,x.user)) setBalance(next,balance(next,x.user)+elapsed*PULSE.rate,x.user);
  }

  const seconds = ms => (ms / 1000).toLocaleString('pt-BR', {
    maximumFractionDigits: 1, minimumFractionDigits: 0
  });
  const frame = $('frame');
  const viewer = $('viewer');
  const viewerResize = $('viewerResize');
  const top = $('top');
  const defaultSandbox = frame.getAttribute('sandbox');
  let active = null, selected = null, session = null;
  let toastId = 0, loadTimeout = 0, raf = 0;
  let frameMode = 'immersive', virtualFull = false;
  let lastActivity = 0, lastEarn = 0, earnTimer = 0;

  // 03 · Detectar — identidade e atividade real.
  function tell(text, time = 4500) {
    $('toast').textContent = text;
    $('toast').hidden = false;
    clearTimeout(toastId);
    toastId = setTimeout(() => { $('toast').hidden = true; }, time);
  }

  async function identity() {
    const n = name();
    $('identityName').textContent = n || 'Visitante';
    $('identityHash').textContent = '';
    if (!n || !globalThis.crypto?.subtle) return;
    try {
      const digest = await crypto.subtle.digest('SHA-256',
        new TextEncoder().encode('kblx:vao-de-ripa:' + norm(n)));
      if (n === name()) $('identityHash').textContent = 'DI · ' +
        Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0'))
          .join('').slice(0, 12);
    } catch {}
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Controles exclusivos do card grande.
  function cardIcon(kind, label) {
    const button = el('button', 'card-icon card-' + kind);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '22');
    svg.setAttribute('height', '22');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', kind === 'play' ? 'M9 5l11 7-11 7z' : 'M7 10V7a5 5 0 0 1 10 0v3 M5 10h14v11H5z M12 14v3');
    if (kind === 'play') path.setAttribute('fill', 'currentColor');
    svg.append(path);
    button.append(svg);
    return button;
  }

  function safeImg(img, e) {
    img.src = e.snapshot || 'assets/icon.svg';
    img.alt = e.title;
    img.addEventListener('error', () => {
      img.classList.add('fallback');
      img.src = 'assets/icon.svg';
    }, { once: true });
    if (!e.snapshot) img.classList.add('fallback');
  }

  function gift(e, user = name()) {
    return !!e.trialUrl && e.id !== 'base' && ls.get(key(e.id, 'bankStartedDelta7', user)) !== '1';
  }

  function previewLabel(e, user = name()) {
    return `${gift(e, user) ? 'Ativar presente' : 'Prévia'} · ${seconds(duration(e, user))}s`;
  }

  function bankCard(e) {
    const box = el('div', 'pulse-bank');
    const amount = balance(e);
    const row = el('div', 'pulse-bank-row');
    row.append(el('span', '', gift(e) ? 'Presente disponível' : 'Saldo de prévia'),
      el('strong', '', `${seconds(amount)} / 78s`));
    const meter = el('progress');
    meter.max = PULSE.cap;
    meter.value = amount;
    meter.setAttribute('aria-label', 'Saldo de prévia');
    box.append(row, meter, el('small', '', `Prévia mínima: ${seconds(PULSE.minimum)}s`));
    return box;
  }

  function renderKeys() {
    const root = $('identityKeys');
    root.replaceChildren();
    editions.forEach(e => {
      const on = licensed(e);
      const btn = el('button', 'identity-key', `${on ? '✓' : '◇'} ${e.short}`);
      btn.type = 'button';
      btn.dataset.active = String(on);
      btn.title = on ? 'Acesso ativo neste navegador' : 'Ativar chave';
      btn.setAttribute('aria-label', `${e.short}: ${on ? 'ativo' : 'ativar chave'}`);
      btn.onclick = () => {
        if (on) { tell(`${e.short}: ${fullMode ? 'liberado nesta demonstração' : 'chave ativa nesta identidade'}.`); return; }
        if (!visible(e)) { const previous = editions.find(item => item.id !== 'ifsw' && !licensed(item)); if(previous) showGate(previous); return; }
        showGate(e);
      };
      root.append(btn);
    });
  }

  function render() {
    closeInline(false);
    const cards = $('cards'), pills = $('pills');
    cards.replaceChildren();
    pills.replaceChildren();
    renderKeys();
    editions.filter(e => visible(e)).forEach(e => {
      const unlocked = licensed(e);
      if(!unlocked && attempts(e)===1) secondGift(e,name());
      const card = el('article', 'product');
      card.dataset.edition = e.id;
      const photo = el('div', 'product-photo');
      const img = el('img');
      safeImg(img, e);
      photo.append(img, el('span', 'tag', unlocked ? 'Ativado' : 'Acesso por chave'));
      const body = el('div', 'product-body');
      body.append(el('span', 'eyebrow', e.brand));
      const titleRow = el('div', 'card-title-row');
      titleRow.append(el('h3', '', e.title));
      if (!unlocked) {
        const lock = cardIcon('lock', 'Ativar chave de ' + e.title);
        lock.onclick = () => showGate(e);
        titleRow.append(lock);
      }
      body.append(titleRow);
      body.append(el('p', '', e.description));
      photo.id = 'card-stage-' + e.id;
      if (unlocked ? e.url : e.trialUrl) {
        const play = cardIcon('play', unlocked ? 'Abrir aplicativo' : 'Reproduzir prévia');
        play.onclick = () => playInline(e, photo);
        photo.append(play);
        img.onclick = play.onclick;
      }
      if (!unlocked && e.id !== 'base' && e.trialUrl) body.append(bankCard(e));
      card.append(photo, body);
      cards.append(card);
    });
    // Pill Mirror original: sempre visível, sem iframe no interior.
    editions.forEach(e => {
      const pill = el('article', 'pillCard');
      const thumb = el('img');
      safeImg(thumb, e);
      const allowed = visible(e);
      const btn = el('button', 'action small', licensed(e) ? 'Abrir' : allowed ? 'Ativar' : 'Bloqueado');
      const activatePill = () => {
        if (!allowed) {
          const previous = editions.find(item => !licensed(item));
          if (previous) showGate(previous);
          return;
        }
        if (licensed(e)) open(e, false);
        else showGate(e);
      };
      btn.onclick = activatePill;
      thumb.onclick = activatePill;
      pill.append(thumb, el('strong', '', e.short), btn);
      pills.append(pill);
    });
  }

  // 06 · Integrar — gate e saldo por edição.
  function updateGate() {
    const e = selected;
    const user = $('userName').value.trim().slice(0, 64) || name();
    const allowed = !!e && visible(e, user);
    $('trialBtn').hidden = !allowed || !e?.trialUrl || licensed(e, user);
    $('trialBtn').disabled = !allowed;
    if (allowed) $('trialBtn').textContent = previewLabel(e, user);
    $('activate').disabled = !!e && !allowed;
    if (e) $('gateText').textContent = !e.trialUrl ? 'Insira a chave para ativar este workspace.' : !allowed
      ? 'Ative a edição anterior com esta identidade primeiro.'
      : gift(e, user)
        ? 'Seu primeiro Pulso é um presente de 78 segundos. O acesso completo requer uma chave.'
        : `Você tem ${seconds(balance(e, user))}s de saldo. A prévia mínima é de 7,8s.`;
  }

  function showGate(e, preview = false) {
    closeInline();
    selected = e;
    $('gateTitle').textContent = e ? e.title : 'Sua identidade DI';
    $('gateLabel').textContent = e ? 'Acesso ao produto' : 'DI · Identidade local';
    $('gateText').textContent = 'Seu nome identifica seus acessos neste navegador.';
    $('userName').value = name();
    $('code').value = '';
    $('codeLabel').hidden = !e;
    $('code').disabled = !e;
    $('activate').textContent = e ? 'Ativar e abrir' : 'Salvar nome';
    $('gateNote').textContent = e
      ? 'Ativação local demonstrativa. Prévia gratuita e limitada; não comprova pagamento.'
      : 'O identificador não é uma autenticação.';
    $('gateStatus').textContent = '';
    $('gateStatus').className = 'status';
    const phone = String(cfg.whatsapp || '').replace(/\D/g, '');
    $('buyLink').hidden = !e || !phone;
    if (e && phone) $('buyLink').href = 'https://wa.me/' + phone + '?text=' +
      encodeURIComponent(`Olá! Quero saber como adquirir ${e.title}.`);
    updateGate();
    if (!$('gate').open) $('gate').showModal();
    if (preview && !$('trialBtn').hidden) $('trialBtn').focus();
  }

  function error(text) {
    $('gateStatus').textContent = text;
    $('gateStatus').className = 'status error';
  }

  function saveName(required = true) {
    const user = $('userName').value.trim().slice(0, 64);
    if (!user && required) { error('Informe seu nome.'); return false; }
    // Transferência conservadora do presente de visitante para a primeira identidade.
    if (user && !name()) {
      editions.forEach(e => {
        if (ls.get(key(e.id, 'bankStartedDelta7', '')) === '1') {
          setBalance(e, Math.min(balance(e, user), balance(e, '')), user);
          ls.set(key(e.id, 'bankStartedDelta7', user), '1');
          ls.set(key(e.id,'symAttempts',user),attempts(e,''));
          if(liked(e,'')) ls.set(key(e.id,'symLike',user),'1');
          if(ls.get(key(e.id,'symSecond',''))) ls.set(key(e.id,'symSecond',user),'1');
        }
      });
    }
    if (user) ls.set('di_userName', user);
    identity();
    render();
    return true;
  }

  $('userName').addEventListener('input', updateGate);
  $('gateForm').addEventListener('submit', ev => {
    ev.preventDefault();
    if (!saveName()) return;
    const e = selected;
    if (!e) { $('gate').close(); return; }
    if (!visible(e)) { error('Ative a edição anterior primeiro.'); return; }
    const code = $('code').value.trim().toLocaleLowerCase('pt-BR').replace(/[\s-]/g, '');
    if (!e.enabled || !e.code || code !== String(e.code).toLowerCase()) {
      error('Chave incorreta ou edição indisponível.'); return;
    }
    ls.set(key(e.id, 'access'), '1');
    $('gate').close();
    render();
    const next = nextEdition(e);
    if (next && !licensed(next)) tell(`${next.short} revelada! Seu presente de ${seconds(balance(next))}s está disponível.`, 7800);
    const photo=$('card-stage-'+e.id);
    if(photo) playInline(e,photo);
  });

  $('trialBtn').onclick = ev => {
    ev.preventDefault();
    if (!saveName(false)) return;
    const e = selected;
    if (!e || !visible(e) || !e.trialUrl) return;
    $('gate').close();
    const photo=$('card-stage-'+e.id);
    if(photo) playInline(e,photo);
  };
  $('editIdentity').onclick = () => showGate(null);
  $('avatar37').onclick = () => showGate(null);
  $('gateClose').onclick = () => $('gate').close();

  // 09 · Expandir — viewer, contagem suave e banco de tempo.
  function head(hidden = false) {
    viewer.dataset.headHidden = String(hidden);
    $('sessionHandle').setAttribute('aria-expanded', String(!hidden));
    $('viewerHead').inert = hidden;
  }
  function bindPull(handle, reveal) {
    let start = null;
    handle.addEventListener('pointerdown', ev => { start = ev.clientY; try { handle.setPointerCapture(ev.pointerId); } catch {} });
    handle.addEventListener('pointerup', ev => { if (start !== null && ev.clientY - start > 12) reveal(); start = null; });
    handle.addEventListener('pointercancel', () => { start = null; });
    handle.addEventListener('click', reveal);
  }

  // SessionWindow · resize somente pela bolinha, sem recriar o iframe.
  function bindResize(handle, target, options) {
    let drag = null;
    let lastTap = 0;
    handle.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 || drag) return;
      ev.preventDefault();
      handle.setPointerCapture(ev.pointerId);
      drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, moved: false };
    });
    handle.addEventListener('pointermove', ev => {
      if (!drag || drag.id !== ev.pointerId) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 6) return;
        if (options.expanded()) options.restore();
        const r = target.getBoundingClientRect();
        drag.width = r.width;
        drag.height = r.height;
        drag.moved = true;
        target.classList.add('session-resizing');
      }
      const w = Math.min(options.maxWidth(), Math.max(240, drag.width + dx));
      const h = Math.min(window.innerHeight, Math.max(120, drag.height + dy));
      target.style.setProperty('--session-width', `${w}px`);
      target.style.setProperty('--session-height', `${h}px`);
    });
    function end(ev) {
      if (!drag || drag.id !== ev.pointerId) return;
      const moved = drag.moved;
      drag = null;
      target.classList.remove('session-resizing');
      if (handle.hasPointerCapture(ev.pointerId)) handle.releasePointerCapture(ev.pointerId);
      if (ev.type !== 'pointerup' || moved) { lastTap = 0; return; }
      const now = performance.now();
      if (lastTap && now - lastTap < 350) { lastTap = 0; options.toggle(); }
      else lastTap = now;
    }
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('lostpointercapture', end);
    handle.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); options.toggle(); }
    });
  }

  function setViewerExpanded(expanded) {
    viewer.classList.toggle('session-windowed', !expanded);
    $('full').textContent = expanded ? '⤡' : '⛶';
    $('full').setAttribute('aria-label', expanded ? 'Recolher janela' : 'Expandir janela');
    virtualFull = expanded;
    head(expanded && frameMode === 'immersive');
  }
  bindResize(viewerResize, viewer, {
    expanded: () => !viewer.classList.contains('session-windowed'),
    restore: () => setViewerExpanded(false),
    toggle: () => setViewerExpanded(viewer.classList.contains('session-windowed')),
    maxWidth: () => window.innerWidth
  });
  function homeHead(hidden) {
    top.classList.toggle('hide', hidden);
    $('homeHandle').hidden = !hidden;
    top.inert = hidden || !!active;
  }
  function sendFrame(type, extra = {}) {
    if (!active) return;
    try {
      const origin = new URL(frame.src, location.href).origin;
      frame.contentWindow.postMessage({ kblx37: true, type, ...extra }, origin === 'null' ? '*' : origin);
    } catch {}
  }
  function setDensity(mode, notify = true) {
    frameMode = mode === 'compact' ? 'compact' : 'immersive';
    viewer.dataset.compact = String(frameMode === 'compact');
    $('viewDensity').textContent = frameMode === 'compact' ? '⤢' : '⤡';
    $('viewDensity').setAttribute('aria-pressed', String(frameMode === 'compact'));
    if (notify) sendFrame('density', { mode: frameMode });
  }

  function mediaSetup() {
    const m = cfg.sessionMedia || {}, box = $('sessionMedia');
    box.replaceChildren();
    box.hidden = true;
    if (!m.url) return;
    try {
      const u = new URL(m.url, location.href);
      if (!['http:', 'https:', 'file:'].includes(u.protocol)) return;
      const node = document.createElement(m.type === 'video' ? 'video' : 'audio');
      node.src = u.href;
      node.controls = true;
      node.preload = 'none';
      node.loop = !!m.loop;
      if (node.tagName === 'VIDEO') node.playsInline = true;
      box.append(node);
      box.hidden = false;
    } catch {}
  }

  function settlePreview(now = Date.now()) {
    if (!session?.trial || !session.started) return;
    const elapsed = Math.min(session.duration, Math.max(0, now - session.started));
    // Saldo consumido apenas pelo tempo efetivo; mínimo gratuito não gera dívida.
    setBalance(active, session.initialBalance - elapsed, session.user);
    session.lastSave = now;
  }

  function animate() {
    if (!session?.trial || !session.started) return;
    const now = Date.now();
    const left = Math.max(0, session.duration - (now - session.started));
    const ratio = Math.min(1, left / session.duration);
    $('progress').value = left;
    $('timer').style.setProperty('--pulse-ratio', String(ratio));
    $('timer').dataset.state = ratio <= 0.15 ? 'ending' : ratio <= 0.39 ? 'warning' : 'active';
    const label = (left / 1000).toLocaleString('pt-BR', {
      minimumFractionDigits: 1, maximumFractionDigits: 1
    }) + ' s · Pulso';
    if ($('timeLeft').textContent !== label) $('timeLeft').textContent = label;
    if (now - session.lastSave >= PULSE.checkpoint || left === 0) settlePreview(now);
    if (!left) {
      const old = active;
      closeViewer();
      showGate(old);
      $('gateStatus').textContent = 'Seu Pulso terminou. Ative com sua chave ou experimente novamente.';
      tell('Pulso concluído.');
      return;
    }
    raf = requestAnimationFrame(animate);
  }

  function accrue(now = Date.now()) {
    if (!session || session.trial || !session.started) return;
    const end = Math.min(now, lastActivity + PULSE.idle);
    const elapsed = document.hidden || !lastActivity ? 0 : Math.max(0, Math.min(PULSE.checkpoint * 2, end - lastEarn));
    lastEarn = now;
    if (!elapsed) return;
    const user = session.user;
    const useKey = key(active.id, 'activeUseDelta7', user);
    ls.set(useKey, number(useKey) + elapsed);
    const next = nextEdition(active);
    if (!next || licensed(next, user)) return;
    const before = balance(next, user);
    const after = Math.min(PULSE.cap, before + elapsed * PULSE.rate);
    setBalance(next, after, user);
    for (const threshold of [78000, 39000, 7800]) {
      if (before < threshold && after >= threshold) {
        tell(`${next.short}: ${seconds(after)}s de prévia acumulados.`);
        break;
      }
    }
  }

  function activity() {
    if (!session || session.trial || !session.started || document.hidden) return;
    const now = Date.now();
    accrue(now);
    lastActivity = now;
  }

  function startSession() {
    if (!session || session.started) return;
    clearTimeout(loadTimeout);
    session.started = Date.now();
    session.lastSave = session.started;
    if (session.trial) {
      recordStart(active, session.user);
      $('progress').max = session.duration;
      $('timer').style.setProperty('--pulse-ratio', '1');
      animate();
    } else {
      lastActivity = 0;
      lastEarn = session.started;
      earnTimer = setInterval(accrue, PULSE.checkpoint);
    }
  }

  function open(e, trial) {
    closeInline();
    if (!visible(e) || (!trial && !licensed(e))) { showGate(e); return; }
    const url = trial ? e.trialUrl : e.url;
    if (!url) { showGate(e); return; }
    active = e;
    session = { user: name(), trial, started: 0, lastSave: 0,
      initialBalance: trial ? balance(e) : 0, duration: trial ? duration(e) : 0 };
    $('viewerTitle').textContent = e.title;
    viewer.hidden = false;
    setViewerExpanded(true);
    $('home').inert = true;
    homeHead(false);
    document.body.style.overflow = 'hidden';
    virtualFull = true;
    setDensity(document.body.classList.contains('compact') ? 'compact' : 'immersive', false);
    head(frameMode === 'immersive');
    $('timer').hidden = !trial;
    if (trial) {
      frame.setAttribute('sandbox', (defaultSandbox || '').split(/\s+/)
        .filter(token => token && token !== 'allow-downloads' && token !== 'allow-popups-to-escape-sandbox').join(' '));
      $('progress').max = session.duration;
      $('progress').value = session.duration;
      $('timer').style.setProperty('--pulse-ratio', '1');
      $('timer').dataset.state = 'active';
      $('timeLeft').textContent = 'Preparando sua prévia…';
    } else if (defaultSandbox !== null) frame.setAttribute('sandbox', defaultSandbox);
    else frame.removeAttribute('sandbox');
    const u = new URL(url, location.href);
    if (trial) u.searchParams.set('kblxTrial', '1');
    // O bridge devolve este identificador para evitar eventos atrasados de outro iframe.
    session.token = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    u.searchParams.set('kblxSession', session.token);
    frame.src = u.href;
    mediaSetup();
    loadTimeout = setTimeout(() => {
      if (session && !session.started) {
        const old = active;
        closeViewer();
        showGate(old);
        error('Não foi possível preparar o aplicativo. Tente novamente.');
      }
    }, 12000);
  }

  function closeViewer() {
    if (session?.trial) { settlePreview(); if(session.started) secondGift(active, session.user); }
    else accrue();
    cancelAnimationFrame(raf);
    clearTimeout(loadTimeout);
    clearInterval(earnTimer);
    session = null;
    active = null;
    frame.src = 'about:blank';
    viewer.hidden = true;
    viewer.style.removeProperty('--session-width');
    viewer.style.removeProperty('--session-height');
    setViewerExpanded(true);
    head(false);
    virtualFull = false;
    $('home').inert = false;
    homeHead(false);
    document.body.style.overflow = '';
    $('sessionMedia').replaceChildren();
    $('sessionMedia').hidden = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    render();
  }

  frame.addEventListener('load', () => { if (active) sendFrame('density', { mode: frameMode }); });
  window.addEventListener('message', ev => {
    if (!active || !session || ev.source !== frame.contentWindow || !ev.data?.kblx37) return;
    if (ev.origin !== new URL(frame.src, location.href).origin) return;
    const d = ev.data;
    if (d.token !== session.token) return;
    if (d.type === 'ready') {
      sendFrame('density', { mode: frameMode });
      startSession();
    } else if (d.type === 'activity') activity();
    else if (d.type === 'scroll' && !virtualFull) {
      if (d.y <= 0 || d.delta < -7) head(false);
      else if (d.y > 55 && d.delta > 7) head(true);
    } else if (d.type === 'density' && ['compact', 'immersive'].includes(d.mode)) setDensity(d.mode, false);
    else if (d.type === 'notice') tell(String(d.text));
  });

  $('back').onclick = closeViewer;
  bindPull($('sessionHandle'), () => head(false));
  $('viewerCollapse').onclick = () => head(true);
  $('homeHandle').onclick = () => homeHead(false);
  $('full').onclick = () => setViewerExpanded(viewer.classList.contains('session-windowed'));
  $('viewDensity').onclick = () => { setDensity(frameMode === 'compact' ? 'immersive' : 'compact'); head(frameMode === 'immersive' && virtualFull); };
  document.addEventListener('visibilitychange', () => {
    if(inline && document.hidden) closeInline();
    if (!session) return;
    if (session.trial) {
      settlePreview();
      cancelAnimationFrame(raf);
      if (!document.hidden) animate();
    } else {
      lastActivity = 0;
      lastEarn = Date.now();
    }
  });
  window.addEventListener('pagehide', () => {
    closeInline(false);
    if (session?.trial) settlePreview();
    else accrue();
    lastActivity = 0;
  });
  window.addEventListener('pageshow', () => {
    if (session?.trial && session.started) { cancelAnimationFrame(raf); animate(); }
    else if (!session && !inline) render();
  });

  // 07 · Selar — aparência original e inicialização.
  const themes = ['day', 'night', 'sunset'];
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    ls.set('di_themeMode', t);
    $('theme').title = 'Tema: ' + t;
    document.querySelector('meta[name=theme-color]').content = t === 'day' ? '#f7f4ed' : t === 'night' ? '#171411' : '#25191e';
  }
  setTheme(themes.includes(ls.get('di_themeMode')) ? ls.get('di_themeMode') : 'day');
  $('theme').onclick = () => setTheme(themes[(themes.indexOf(document.documentElement.dataset.theme) + 1) % 3]);
  document.body.classList.toggle('compact', ls.get('kblx_d35_density') === 'compact');
  $('density').onclick = () => {
    const compact = document.body.classList.toggle('compact');
    ls.set('kblx_d35_density', compact ? 'compact' : 'immersive');
  };
  let prev = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y !== 0 && Math.abs(y - prev) < 8) return;
    if (!active) homeHead(y > 90 && y > prev);
    prev = y;
  }, { passive: true });
  identity();
  render();
  setTimeout(() => {
    const e = editions.find(item => visible(item) && !licensed(item) && gift(item));
    if (!active && !$('gate').open && e && !ls.get(key(e.id, 'welcomeBankDelta7'))) {
      ls.set(key(e.id, 'welcomeBankDelta7'), '1');
      tell(`Seu presente: ${seconds(balance(e))}s de prévia em ${e.short}.`, 7800);
    }
  }, 1200);
})();
