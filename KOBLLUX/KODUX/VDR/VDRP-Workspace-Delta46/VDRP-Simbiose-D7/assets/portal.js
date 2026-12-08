/* KOBLLUX · Banco de Pulso Δ7 — portal local */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const cfg = window.DISTRIBUTION_CONFIG;
  const editions = cfg.editions;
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
  const licensed = (e, user = name()) => !!e && e.enabled && !!user &&
    ls.get(key(e.id, 'access', user)) === '1';
  const visible = (e, user = name()) => {
    const i = editions.indexOf(e);
    return i >= 0 && editions.slice(0, i).every(item => licensed(item, user));
  };
  const nextEdition = e => editions[editions.indexOf(e) + 1];
  const balance = (e, user = name()) => Math.min(PULSE.cap,
    number(key(e.id, 'bankDelta7', user), PULSE.gift));
  const setBalance = (e, value, user = name()) => ls.set(
    key(e.id, 'bankDelta7', user), Math.max(0, Math.min(PULSE.cap, value)));
  const attempts = (e, user = name()) => number(key(e.id, 'symAttempts', user),
    ls.get(key(e.id, 'bankStartedDelta7', user)) === '1' ? 1 : 0);
  const duration = (e, user = name()) => Math.max(PULSE.minimum, balance(e, user));
  const liked = (e, user = name()) => ls.get(key(e.id, 'symLike', user)) === '1';
  const resources = [
    ['Feeling', 'https://feelingthecore.com.br/'],
    ['78 Frames', 'https://78frames.com.br/'],
    ['Infodose Home', 'https://infodose.com.br/home'],
    ['Infodose Splash', 'https://infodose.com.br/splash'],
    ['DMvOS', 'https://infodose.com.br/DmVoS'],
    ['Nébula', 'https://infodose.com.br/nébula']
  ];
  let inline = null;
  let expanded = false;
  function finishCredit(e, user, elapsed, initial) {
    setBalance(e, initial - elapsed, user);
  }
  function secondGift(e, user) {
    if (attempts(e, user) === 1 && !ls.get(key(e.id, 'symSecond', user))) {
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
    cancelAnimationFrame(x.raf);
    clearTimeout(x.timeout);
    if (x.started) {
      finishCredit(x.e, x.user, Math.min(x.duration, Math.max(0, Date.now() - x.started)), x.initial);
      secondGift(x.e, x.user);
    }
    x.frame.remove();
    if (repaint) render();
  }
  function playInline(e, photo) {
    if (!liked(e) || !visible(e) || licensed(e) || !e.trialUrl) return;
    if (inline) {
      closeInline();
      photo = Array.from($('cards').querySelectorAll('.product')).find(card => card.dataset.edition === e.id)?.querySelector('.product-photo');
      if (!photo) return;
    }
    const user = name();
    const f = el('iframe', 'sym-frame');
    f.title = 'Prévia interativa de ' + e.title;
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
    f.referrerPolicy = 'no-referrer';
    const token = globalThis.crypto?.randomUUID?.() || String(Math.random());
    const u = new URL(e.trialUrl, location.href);
    u.searchParams.set('kblxTrial', '1');
    u.searchParams.set('kblxSession', token);
    const x = inline = {e, user, frame:f, token, initial:balance(e,user), duration:duration(e,user), started:0, raf:0};
    const controls = el('div','sym-inline-controls');
    const meter = el('progress'); meter.max=x.duration; meter.value=x.duration;
    const clock = el('span','','Carregando…');
    const stop = el('button','action small','Fechar'); stop.onclick=()=>closeInline();
    controls.append(clock,meter,stop);
    photo.replaceChildren(f,controls); photo.classList.add('sym-playing');
    x.tick = function tick() {
      if (inline !== x) return;
      const elapsed = Math.min(x.duration, Math.max(0, Date.now()-x.started));
      meter.value=x.duration-elapsed;
      if(!x.lastSave || Date.now()-x.lastSave>=1000){finishCredit(x.e,x.user,elapsed,x.initial);x.lastSave=Date.now();}
      clock.textContent=seconds(x.duration-elapsed)+'s';
      if (elapsed>=x.duration) { closeInline(); tell('Prévia concluída. Ative a edição ou experimente novamente.'); return; }
      x.raf=requestAnimationFrame(tick);
    };
    f.src=u.href;
    x.timeout=setTimeout(()=>{if(inline===x&&!x.started){closeInline();tell('Prévia indisponível. Tente novamente.');}},12000);
  }
  window.addEventListener('message', ev => {
    const x=inline;
    if (!x || ev.source!==x.frame.contentWindow || ev.origin!==new URL(x.frame.src).origin || !ev.data?.kblx37 || ev.data.token!==x.token) return;
    if(ev.data.type==='ready'&&!x.started){clearTimeout(x.timeout);x.started=Date.now();recordStart(x.e,x.user);x.tick();}
  });
  function simbiose() {
    let section = $('sym-context');
    if (!section) { section=el('section','sym-context');section.id='sym-context';$('pills').after(section); }
    section.replaceChildren();
    const count = editions.filter(e=>liked(e)).length;
    section.hidden=!count;
    if(!count) return;
    const toggle=el('button','action secondary',expanded?'Recolher Simbiose':'Expandir em contexto · Simbiose');
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.onclick=()=>{expanded=!expanded;simbiose();};
    section.append(toggle);
    if(!expanded) return;
    section.append(el('p','','Se você chegou até aqui, você merece saber. Você acaba de receber sugestões Infodose para explorar.'));
    const list=el('div','pills sym-pills');
    resources.slice(0,Math.min(resources.length, count*2)).forEach(([title,url])=>{
      const pill=el('article','pillCard sym-pill');
      pill.append(el('span','sym-mark',title.slice(0,2).toUpperCase()),el('strong','',title));
      const a=el('a','action small','Conectar');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
      a.onclick=()=>tell('Se você chegou até aqui, você merece saber. Você recebeu uma Infodose de '+title+'.',7800);
      pill.append(a);list.append(pill);
    });
    section.append(list,el('p','','Use, transforme, devolva do seu jeito, sempre único, sempre seu.'));
  }
  const seconds = ms => (ms / 1000).toLocaleString('pt-BR', {
    maximumFractionDigits: 1, minimumFractionDigits: 0
  });
  const frame = $('frame');
  const viewer = $('viewer');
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
    return ls.get(key(e.id, 'bankStartedDelta7', user)) !== '1';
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

  function render() {
    closeInline(false);
    const cards = $('cards'), pills = $('pills');
    cards.replaceChildren();
    pills.replaceChildren();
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
      body.append(el('span', 'eyebrow', e.brand), el('h3', '', e.title),
        el('p', '', e.description));
      const main = el('button', 'action primary', unlocked ? 'Abrir aplicativo' : previewLabel(e));
      main.onclick = () => unlocked ? open(e, false) : showGate(e, true);
      if (!unlocked) {
        body.append(bankCard(e));
        if (attempts(e)>0 && e.trialUrl) {
          const like = el('button','action secondary', liked(e) ? '♥ Prévia no card liberada' : '♡ Gostei · Liberar prévia no card');
          like.setAttribute('aria-pressed',String(liked(e)));
          like.onclick=()=>{
            if(!liked(e)){ls.set(key(e.id,'symLike'),'1');expanded=true;render();tell('Se você chegou até aqui, você merece saber. Você acaba de receber a prévia no card e uma Infodose de Simbiose.',7800);}
            else playInline(e,photo);
          };
          body.append(like);
          if(liked(e)){
            const play=el('button','sym-play','▷ Play · '+seconds(duration(e))+'s');
            play.onclick=()=>playInline(e,photo);photo.append(play);
          }
        }
        if (e.trialUrl) body.append(main);
        const unlock = el('button', 'action secondary', 'Ativar chave');
        unlock.onclick = () => showGate(e);
        body.append(unlock);
      } else {
        const used = number(key(e.id, 'activeUseDelta7'));
        body.append(el('small', 'pulse-usage', `Uso ativo · ${seconds(used)}s`), main);
      }
      card.append(photo, body);
      cards.append(card);
      const pill = el('article', 'pillCard');
      const thumb = el('img');
      safeImg(thumb, e);
      const btn = el('button', 'action small', unlocked ? 'Abrir' : `${seconds(duration(e))}s · Prévia`);
      btn.onclick = main.onclick;
      thumb.onclick = main.onclick;
      pill.append(thumb, el('strong', '', e.short), btn);
      pills.append(pill);
    });
    simbiose();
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
    if (e) $('gateText').textContent = !allowed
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
        if (!gift(e, '')) {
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
    open(e, false);
  });

  $('trialBtn').onclick = ev => {
    ev.preventDefault();
    if (!saveName(false)) return;
    const e = selected;
    if (!e || !visible(e) || !e.trialUrl) return;
    $('gate').close();
    open(e, !licensed(e));
  };
  $('editIdentity').onclick = () => showGate(null);
  $('avatar37').onclick = () => showGate(null);
  $('gateClose').onclick = () => $('gate').close();

  // 09 · Expandir — viewer, contagem suave e banco de tempo.
  function head(hidden) {
    viewer.dataset.headHidden = String(hidden);
    $('sessionHandle').setAttribute('aria-expanded', String(!hidden));
    $('viewerHead').inert = hidden;
  }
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
    $('home').inert = true;
    homeHead(false);
    document.body.style.overflow = 'hidden';
    virtualFull = false;
    head(false);
    setDensity(document.body.classList.contains('compact') ? 'compact' : 'immersive', false);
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
  $('sessionHandle').onclick = () => { virtualFull = false; head(false); };
  $('homeHandle').onclick = () => homeHead(false);
  $('full').onclick = () => { virtualFull = true; head(true); };
  $('viewDensity').onclick = () => setDensity(frameMode === 'compact' ? 'immersive' : 'compact');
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
