(() => {
  'use strict';
  const $ = id => document.getElementById(id),
    cfg = window.DISTRIBUTION_CONFIG,
    editions = cfg.editions;
  const mem = {};
  const ls = { get(k) { try { return localStorage.getItem(k) ?? mem[k] ?? null } catch { return mem[k] ?? null } }, set(k, v) { mem[k] = String(v); try { localStorage.setItem(k, String(v)) } catch {} }, del(k) { delete mem[k]; try { localStorage.removeItem(k) } catch {} } };
  let active = null,
    selected = null,
    identityOnly = false,
    deadline = 0,
    tickId = 0,
    toastId = 0,
    trialDuration = 0,
    pending = 0,
    loadTimeout = 0,
    frameMode = "immersive",
    virtualFull = false;
  const norm = s => s.trim().normalize('NFKC').toLocaleLowerCase('pt-BR');
  const name = () => ls.get('di_userName') || '';
  const key = (id, type) => `kblx_d35:${encodeURIComponent(norm(name()))}:${id}:${type}`;
  const licensed = e => e.access === 'base' || (e.enabled && !!name() && ls.get(key(e.id, 'access')) === '1');
  const remaining = e => Math.max(0, Number(ls.get(key(e.id, 'until')) || 0) - Date.now());
  
  function tell(t) { $('toast').textContent = t;
    $('toast').hidden = false;
    clearTimeout(toastId);
    toastId = setTimeout(() => $('toast').hidden = true, 3600) } async function identity() { let n = name();
    $('identityName').textContent = n || 'Visitante';
    $('identityHash').textContent = ''; if (n && crypto.subtle) { try { let d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kblx:vao-de-ripa:' + norm(n))); if (n === name()) $('identityHash').textContent = 'DI · ' + Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12) } catch {} } }
  
  function safeImg(img, e) { img.src = e.snapshot || 'assets/icon.svg';
    img.alt = e.snapshot ? 'Prévia de ' + e.title : e.title;
    img.addEventListener('error', () => { img.classList.add('fallback');
      img.src = 'assets/icon.svg' }, { once: true }); if (!e.snapshot) img.classList.add('fallback') }
  
  function el(tag, cls, txt) { let x = document.createElement(tag); if (cls) x.className = cls; if (txt !== undefined) x.textContent = txt; return x }
  
  function cardLabel(e) { return licensed(e) ? 'Abrir aplicativo' : remaining(e) > 0 ? 'Retomar prévia' : 'Ativar acesso' }
  
  function render() { let cards = $('cards'),
      pills = $('pills');
    cards.replaceChildren();
    pills.replaceChildren();
    editions.forEach(e => { let c = el('article', 'product'),
        photo = el('div', 'product-photo'),
        img = el('img');
      safeImg(img, e);
      photo.append(img, el('span', 'tag', e.access === 'base' ? 'Calculadora' : licensed(e) ? 'Ativado' : e.id === 'pro' ? 'Pro · reservado' : 'Design Edition')); let b = el('div', 'product-body'),
        btn = el('button', 'action ' + (licensed(e) ? 'primary' : 'secondary'), cardLabel(e));
      btn.onclick = () => choose(e);
      b.append(el('span', 'eyebrow', e.brand), el('h3', '', e.title), el('p', '', e.description), btn);
      c.append(photo, b);
      cards.append(c); let p = el('article', 'pillCard'),
        thumb = el('img');
      safeImg(thumb, e); let open = el('button', 'action small', licensed(e) ? 'Abrir' : remaining(e) > 0 ? 'Retomar' : 'Ativar');
      open.onclick = () => choose(e);
      thumb.addEventListener('click', () => choose(e));
      p.append(thumb, el('strong', '', e.short), open);
      pills.append(p) }) }
  
  function choose(e) { if (licensed(e)) { open(e, false); return } if (remaining(e) > 0 && e.trialUrl) { open(e, true); return } showGate(e) }
  
  function showGate(e) { selected = e;
    identityOnly = !e;
    $('gateTitle').textContent = e ? e.title : 'Sua identidade DI';
    $('gateText').textContent = e ? 'Informe seu nome e sua chave para acessar esta edição.' : 'Seu nome identifica seus acessos neste navegador.';
    $('gateLabel').textContent = e ? 'Acesso ao produto' : 'DI · Identidade local';
    $('userName').value = name();
    $('code').value = '';
    $('trialBtn').textContent = 'Experimentar · 7,8 segundos';
    $('trialBtn').disabled = !!e && remaining(e) <= 0 && ls.get(key(e.id, 'first37')) === '1'; if ($('trialBtn').disabled) $('trialBtn').textContent = 'Prévia inicial utilizada';
    $('codeLabel').hidden = !e;
    $('code').disabled = !e;
    $('trialBtn').hidden = !e || !e.trialUrl;
    $('buyLink').hidden = !e;
    $('activate').textContent = e ? 'Ativar e abrir' : 'Salvar nome';
    $('gateNote').textContent = e ? (e.enabled ? 'Código demonstrativo; não comprova pagamento.' : 'A edição comercial não está neste pacote. A prévia é da Design Edition.') : 'O identificador não é uma autenticação.';
    $('gateStatus').textContent = '';
    $('gateStatus').className = 'status'; if (e) { const msg = `Olá! Quero saber como adquirir ${e.title}.`; let phone = String(cfg.whatsapp || '').replace(/\D/g, '');
      $('buyLink').href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg) } $('gate').showModal(); }
  
  function error(t) { $('gateStatus').textContent = t;
    $('gateStatus').className = 'status error' }
  
  function saveName() { let n = $('userName').value.trim().slice(0, 64); if (!n) { error('Informe seu nome.'); return false } ls.set('di_userName', n);
    identity();
    render(); return true }
  
  function startTrial(e, duration, first = false) { if (!e?.trialUrl) { error('Prévia indisponível.'); return } const end = Number(ls.get(key(e.id, 'until')) || 0);
    $('gate').close(); if (end > Date.now()) { open(e, true); return } open(e, true, { duration, first }) } $('gateForm').addEventListener('submit', ev => { ev.preventDefault(); if (!saveName()) return; if (identityOnly) { $('gate').close(); return } let e = selected,
      c = $('code').value.trim().toLocaleLowerCase('pt-BR').replace(/[\s-]/g, ''); if (['78', '39', 'feeling'].includes(c)) { startTrial(e, c === '78' ? 78000 : c === '39' ? 234000 : 7800); return } if (!e.enabled) { error('A edição Pro será liberada após confirmação do acesso.'); return } if (c !== e.code) { error('Chave incorreta. Confira e tente novamente.'); return } ls.set(key(e.id, 'access'), '1');
    $('gate').close();
    render();
    open(e, false) });
  $('trialBtn').onclick = () => { if ($('userName').value.trim() && !saveName()) return; const e = selected; if (remaining(e) <= 0 && ls.get(key(e.id, 'first37')) === '1') { error('Prévia inicial utilizada. Use uma chave de Pulso.'); return } startTrial(e, 7800, true) };
  $('editIdentity').onclick = () => showGate(null);
  $('gateClose').onclick = () => $('gate').close();
  const frame = $('frame'),
    viewer = $('viewer'),
    top = $('top');
  const defaultSandbox = frame.getAttribute('sandbox');
  
  function head(hidden) { viewer.dataset.headHidden = String(hidden);
    $('sessionHandle').setAttribute('aria-expanded', String(!hidden));
    $('viewerHead').inert = hidden; }
  
  function homeHead(hidden) { top.classList.toggle('hide', hidden);
    $('homeHandle').hidden = !hidden;
    top.inert = hidden || !!active; }
  
  function sendFrame(type, extra = {}) { if (!active) return; try { const u = new URL(frame.src, location.href);
      frame.contentWindow.postMessage({ kblx37: true, type, ...extra }, u.origin === 'null' ? '*' : u.origin) } catch {} }
  
  function setDensity(mode, notify = true) { frameMode = mode === 'compact' ? 'compact' : 'immersive';
    viewer.dataset.compact = String(frameMode === 'compact');
    $('viewDensity').textContent = frameMode === 'compact' ? '⤢' : '⤡';
    $('viewDensity').setAttribute('aria-pressed', String(frameMode === 'compact')); if (notify) sendFrame('density', { mode: frameMode }); }
  
  function refreshTimer() { if (!deadline) return; let ms = Math.max(0, deadline - Date.now());
    $('timeLeft').textContent = (ms / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s · Pulso';
    $('progress').value = ms; if (ms <= 0) { let old = active;
      closeViewer();
      tell('Seu Pulso terminou.'); if (old) showGate(old) } }
  
  function startClock() { if (!pending || !active) return; const spec = pending;
    pending = 0;
    clearTimeout(loadTimeout);
    trialDuration = spec.duration;
    deadline = Date.now() + trialDuration;
    ls.set(key(active.id, 'until'), deadline);
    ls.set(key(active.id, 'duration37'), trialDuration); if (spec.first) ls.set(key(active.id, 'first37'), '1');
    $('progress').max = trialDuration;
    refreshTimer(); if (active) tickId = setInterval(refreshTimer, 100) }
  
  function mediaSetup() { const m = cfg.sessionMedia || {},
      box = $('sessionMedia');
    box.replaceChildren();
    box.hidden = true; if (!m.url) return; try { const u = new URL(m.url, location.href); if (!['http:', 'https:', 'file:'].includes(u.protocol)) return; const node = document.createElement(m.type === 'video' ? 'video' : 'audio');
      node.src = u.href;
      node.controls = true;
      node.preload = 'none';
      node.loop = !!m.loop; if (node.tagName === 'VIDEO') node.playsInline = true;
      box.append(node);
      box.hidden = false; } catch {} }
  
  function open(e, trial, spec = null) { if (trial && !spec && remaining(e) <= 0) { showGate(e); return } const url = trial ? e.trialUrl : e.url; if (!url) { showGate(e); return } active = e;
    pending = spec || 0;
    deadline = trial && !spec ? Number(ls.get(key(e.id, 'until'))) : 0;
    trialDuration = trial ? (spec?.duration || Number(ls.get(key(e.id, 'duration37'))) || 78000) : 0;
    $('viewerTitle').textContent = trial && !e.enabled ? e.title + ' · prévia Design' : e.title;
    viewer.hidden = false;
    $('home').inert = true;
    homeHead(false);
    document.body.style.overflow = 'hidden';
    virtualFull = false;
    head(false);
    setDensity(document.body.classList.contains('compact') ? 'compact' : 'immersive', false);
    $('timer').hidden = !trial;
    clearInterval(tickId);
    clearTimeout(loadTimeout);
    frame.setAttribute('sandbox', trial ? defaultSandbox.replace(' allow-downloads', '') : defaultSandbox); const u = new URL(url, location.href); if (trial) u.searchParams.set('kblxTrial', '1');
    frame.src = u.href;
    mediaSetup(); if (trial) { $('progress').max = trialDuration;
      $('progress').value = trialDuration; if (spec) { $('timeLeft').textContent = 'Preparando sua prévia…';
        loadTimeout = setTimeout(() => { if (pending && active) { const old = active;
            closeViewer();
            tell('Não foi possível carregar a prévia.');
            showGate(old) } }, 12000) } else { refreshTimer(); if (active) tickId = setInterval(refreshTimer, 100) } } }
  
  function closeViewer() { clearInterval(tickId);
    clearTimeout(loadTimeout);
    tickId = 0;
    pending = 0;
    active = null;
    deadline = 0;
    frame.src = 'about:blank';
    viewer.hidden = true;
    head(false);
    virtualFull = false;
    $('home').inert = false;
    homeHead(false);
    document.body.style.overflow = '';
    $('sessionMedia').replaceChildren();
    $('sessionMedia').hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    render(); }
  frame.addEventListener('load', () => { if (!active) return;
    sendFrame('density', { mode: frameMode }); if (pending) { try { if (frame.contentWindow.location.href === 'about:blank') return; } catch {} startClock() } });
  window.addEventListener('message', ev => { if (!active || ev.source !== frame.contentWindow || !ev.data?.kblx37) return; const origin = new URL(frame.src, location.href).origin; if (ev.origin !== origin) return; const d = ev.data; if (d.type === 'ready') { sendFrame('density', { mode: frameMode }); if (pending) startClock() } else if (d.type === 'scroll' && !virtualFull) { if (d.y <= 0 || d.delta < -7) head(false);
      else if (d.y > 55 && d.delta > 7) head(true) } else if (d.type === 'density' && ['compact', 'immersive'].includes(d.mode)) setDensity(d.mode, false);
    else if (d.type === 'notice') tell(d.text) });
  $('back').onclick = closeViewer;
  $('sessionHandle').onclick = () => { virtualFull = false;
    head(false) };
  $('homeHandle').onclick = () => homeHead(false);
  document.addEventListener('visibilitychange', () => { if (active && deadline) refreshTimer() });
  window.addEventListener('pageshow', () => { if (active && deadline) refreshTimer() });
  $('full').onclick = () => { virtualFull = true;
    head(true) };
  $('viewDensity').onclick = () => setDensity(frameMode === 'compact' ? 'immersive' : 'compact');
  $('avatar37').onclick = () => showGate(null);
  const themes = ['day', 'night', 'sunset'];
  
  function setTheme(t) { document.documentElement.dataset.theme = t;
    ls.set('di_themeMode', t);
    $('theme').title = 'Tema: ' + t;
    document.querySelector('meta[name=theme-color]').content = t === 'day' ? '#f7f4ed' : t === 'night' ? '#171411' : '#25191e' } setTheme(themes.includes(ls.get('di_themeMode')) ? ls.get('di_themeMode') : 'day');
  $('theme').onclick = () => setTheme(themes[(themes.indexOf(document.documentElement.dataset.theme) + 1) % 3]);
  document.body.classList.toggle('compact', ls.get('kblx_d35_density') === 'compact');
  $('density').onclick = () => { let c = document.body.classList.toggle('compact');
    ls.set('kblx_d35_density', c ? 'compact' : 'immersive') };
  let prev = window.scrollY;
  window.addEventListener('scroll', () => { let y = window.scrollY; if (y !== 0 && Math.abs(y - prev) < 8) return; if (!active) homeHead(y > 90 && y > prev);
    prev = y }, { passive: true });
  identity();
  render();
})();