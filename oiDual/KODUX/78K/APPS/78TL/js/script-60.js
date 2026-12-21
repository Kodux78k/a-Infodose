
(() => {
  'use strict';
  const root = document.getElementById('root');
  window.TLNativeEditor = {showAdd(active) {
    root.querySelectorAll('.tl-gerardo-block-add').forEach(button => button.remove());
    if (!active) {
      if (context && !context.demo) closeImporter();
      return;
    }
    for (const record of tlSourceDocument?.changes || []) {
      const block = record.node;
      if (!root.contains(block) || !block.matches('summary > :is(h1,h2,h3,h4,h5,h6)')) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn tl-gerardo-block-add';
      button.dataset.ttsIgnore = '';
      button.dataset.noMonada = '';
      button.setAttribute('contenteditable', 'false');
      button.setAttribute('aria-label', 'Abrir Gerardo 369 depois deste bloco');
      button.title = 'Colar ou importar nesta seção';
      button.setAttribute('aria-label', 'Abrir Gerardo 369 neste título');
      button.textContent = '＋';
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        openEntry(record, false, button);
      });
      block.parentElement.append(button);
    }
  }};
  const importer = document.getElementById('imp');
  const sourceField = document.getElementById('srcText');
  const textPanel = document.getElementById('tab-text');
  const flat = document.getElementById('tl-auto-flat');
  const nested = document.getElementById('tl-auto-nested');
  const destination = document.createElement('small');
  destination.className = 'tl-auto-destination';
  const status = document.createElement('small');
  status.className = 'tl-auto-status';
  status.setAttribute('role','status');
  const importButton = document.createElement('button');
  importButton.className = 'btn tl-auto-import';
  importButton.type = 'button';
  importButton.textContent = '＋ Importar';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.id = 'tl-auto-input-file';
  fileInput.dataset.mdgenUpload = '1';
  fileInput.accept = '.txt,.md,.markdown,.html,.htm,text/plain,text/markdown,text/html';
  fileInput.hidden = true;
  textPanel.prepend(destination);
  textPanel.append(importButton, fileInput, status);
  let context = null, pickerRun = 0;
  const labels = { flat:flat.textContent, nested:nested.textContent };
  function resetEntry() {
    if (!context) return;
    const {draft,trigger} = context;
    context = null;
    pickerRun++;
    delete importer.dataset.tlAutoContext;
    sourceField.value = draft;
    status.textContent = '';
    destination.textContent = '';
    flat.textContent = labels.flat;
    nested.textContent = labels.nested;
    if (trigger?.isConnected) trigger.focus({preventScroll:true});
  }
  document.addEventListener('tl:importer-close', resetEntry);
  function openEntry(record = null, demo = false, trigger = document.activeElement) {
    if (!demo && (!tlBookEditOn || !tlSourceDocument)) return;
    if (context) return;
    context = {record, doc:tlSourceDocument, demo, draft:sourceField.value, trigger};
    pickerRun++;
    importer.dataset.tlAutoContext = demo ? 'demo' : 'insert';
    destination.textContent = demo ? 'Gerardo 369 · Auto‑Gerar' :
      record ? 'Inserir depois do bloco escolhido' : 'Adicionar ao final do documento';
    if (!demo) flat.textContent = record ? 'Inserir depois do bloco' : 'Adicionar ao final';
    sourceField.value = '';
    importer.querySelector('[data-tab="text"]').click();
    openImporter();
    sourceField.focus();
  }
  window.TLGerardoOpen = trigger => openEntry(null, true, trigger);
  importButton.onclick = () => fileInput.click();
  fileInput.addEventListener('change', async event => {
    event.stopImmediatePropagation();
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file || !context) return;
    if (!/\.(txt|md|markdown|html|htm)$/i.test(file.name)) {
      status.textContent = 'Escolha um arquivo TXT ou Markdown.';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      status.textContent = 'O limite por arquivo é 2 MB.';
      return;
    }
    const run = ++pickerRun;
    try {
      const text = (await file.text()).replace(/^\uFEFF/, '');
      if (!context || run !== pickerRun) return;
      sourceField.value = sourceField.value.trim() ? sourceField.value.trimEnd() + '\n\n' + text : text;
      status.textContent = file.name + ' carregado.';
      sourceField.focus();
    } catch (_) {
      if (context && run === pickerRun) status.textContent = 'Não consegui ler o arquivo.';
    }
  });

  importer.addEventListener('click', event => {
    if (!context) return;
    const clicked = event.target.closest('#tl-auto-flat,#tl-auto-nested,.btn-gen-inteligente');
    if (!clicked) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const session = context;
    let text = sourceField.value.trim();
    if (!text) { status.textContent = 'Cole um texto ou importe um arquivo.'; sourceField.focus(); return; }
    if (clicked.classList.contains('btn-gen-inteligente') && typeof generateSmartMD === 'function') {
      text = generateSmartMD(text);
    }
    // Conteúdo vindo do Gerardo é texto/Markdown; não executar HTML colado.
    const input = TLUniversalSource(text);
    if (session.demo) {
      closeImporter();
      (clicked===nested ? autoBuildNested : autoBuild)(input);
      return;
    }
    if (!tlBookEditOn || tlSourceDocument !== session.doc) { closeImporter(); return; }
    const currentMarkdown = tlSourceMarkdown();
    if (currentMarkdown === null) return;
    const book = session.record
      ? tlSourceMarkdown({at:session.record.end, markdown:input})
      : currentMarkdown.trimEnd() + '\n\n' + input + '\n';
    const build = session.doc.nested ? autoBuildNested : autoBuild;
    const lastY = window.scrollY;
    closeImporter();
    build(book);
    window.TLSetBookEditor?.(true, false);
    tlSaveLocalEdits();
    requestAnimationFrame(() => window.scrollTo({top:lastY,behavior:'instant'}));
    toast('Informações inseridas no documento.');
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !context) return;
    event.preventDefault();
    event.stopPropagation();
    closeImporter();
  }, true);

  const preview = document.getElementById('tl-gerardo-preview');
  const previewFrame = preview.querySelector('iframe');
  preview.addEventListener('close', () => previewFrame.removeAttribute('src'));
  root.addEventListener('click', event => {
    const btn = event.target.closest('button[data-tl-gerardo-url]');
    if (!btn || preview.open) return;
    event.preventDefault();
    event.stopPropagation();
    if (tlBookEditOn) return;
    const url = TLGerardoURL(btn.dataset.tlGerardoUrl);
    if (!url) return;
    preview.querySelector('h2').textContent = btn.textContent.trim() || url.hostname;
    preview.querySelector('a').href = url.href;
    previewFrame.title = btn.textContent.trim() || 'Prévia do link';
    previewFrame.src = url.href;
    preview.showModal();
  }, true);

  // Camada de melodia independente do MPC. Nenhum áudio começa sozinho.
  const button=document.getElementById('tl2-doc-soneto');
  let ctx, output, sources=[], finish=0, generation=0;
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try { ctx ||= new Audio(); if (ctx.state==='suspended') ctx.resume().catch(()=>{}); } catch (_) {}
  }
  window.TLSonetoUnlock = unlock;
  window.TLSonetoCue = desc => {
    if (window.Tone && typeof window.KOBSonoro?.sfx==='function') return window.KOBSonoro.sfx(desc);
    unlock();
    if (!ctx || ctx.state==='closed') return;
    const tag=String(desc).toLowerCase();
    const down=/impacto|batida|grave|explos/.test(tag);
    const first=ctx.currentTime+.01;
    const freqs=down?[160,77]:/cristal|brilho|sino/.test(tag)?[620,830,1040]:[330,470];
    freqs.forEach((freq,index)=>{
      const start=first+index*.055, length=down?.14:.19;
      const osc=ctx.createOscillator(), env=ctx.createGain();
      osc.type=down?'triangle':'sine';
      osc.frequency.setValueAtTime(freq,start);
      osc.frequency.exponentialRampToValueAtTime(freq*(down?.57:1.18),start+length);
      env.gain.setValueAtTime(.001,start);
      env.gain.exponentialRampToValueAtTime(.13,start+.015);
      env.gain.exponentialRampToValueAtTime(.001,start+length);
      osc.connect(env).connect(ctx.destination);
      osc.start(start); osc.stop(start+length+.01);
      osc.onended=()=>{osc.disconnect();env.disconnect();};
    });
  };
  function stop(){
    generation++;
    clearTimeout(finish);
    for (const oscillator of sources) { try { oscillator.stop(); } catch (_) {} }
    sources=[];
    output?.disconnect();
    output=null;
    button.setAttribute('aria-pressed','false');
    button.title='Tocar soneto do documento';
    button.setAttribute('aria-label',button.title);
  }
  button.addEventListener('click',async ()=>{
    if (output) { stop(); return; }
    const md = tlSourceMarkdown();
    if (!md?.trim()) { toast('Abra um documento para tocar o soneto.'); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { toast('Áudio indisponível neste navegador.'); return; }
    const run=++generation;
    try {
      ctx ||= new Audio();
      await ctx.resume();
      if (run!==generation) return;
      // Usa o texto do livro, não os descritores de efeitos ou o HTML incorporado.
      const words=(md.replace(/^\s*<iframe\b.*$/gim,'')
        .replace(/\[\[[^\]\n]*\]\]/g,'')
        .match(/[\p{L}]{2,}/gu)||[]).slice(0,48);
      if (!words.length) { toast('O documento não tem texto para gerar a melodia.'); return; }
      const mpcBpm=Number(window.KOBMPC?.state?.bpm);
      const beat=60/(Number.isFinite(mpcBpm)?Math.min(170,Math.max(55,mpcBpm)):100);
      const scale=[0,2,4,7,9];
      output=ctx.createGain();
      output.gain.value=.17;
      output.connect(ctx.destination);
      const first=ctx.currentTime+.06;
      words.forEach((word,i)=>{
        const start=first+i*beat/2;
        const value=[...word.toLowerCase()].reduce((acc,c)=>acc+c.codePointAt(0),0);
        const note=scale[value%scale.length]+(i%8<4?0:12);
        const oscillator=ctx.createOscillator(), envelope=ctx.createGain();
        oscillator.type='sine';
        oscillator.frequency.value=216*Math.pow(2,note/12);
        envelope.gain.setValueAtTime(.001,start);
        envelope.gain.exponentialRampToValueAtTime(.48,start+.025);
        envelope.gain.exponentialRampToValueAtTime(.001,start+beat*.72);
        oscillator.connect(envelope).connect(output);
        oscillator.start(start);
        oscillator.stop(start+beat*.74);
        oscillator.onended=()=>{ oscillator.disconnect(); envelope.disconnect(); };
        sources.push(oscillator);
      });
      button.setAttribute('aria-pressed','true');
      button.title='Parar soneto do documento';
      button.setAttribute('aria-label',button.title);
      finish=setTimeout(stop,1000*(words.length*beat/2+beat));
    } catch (_) { stop(); toast('Não consegui iniciar o soneto.'); }
  });
  window.addEventListener('pagehide',stop);
})();
