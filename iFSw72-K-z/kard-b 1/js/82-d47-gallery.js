


/* Δ47 · Gallery mirror: one native engine, no executable preview. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const E = id => document.getElementById(id);
  const grid = E('tabGrid'), overlay = E('tabSwitcherOverlay');
  const mirror = E('g39-mirror'), hero = E('g39-hero');
  const payloads = JSON.parse(E('g39-payloads').textContent);
  const actionRow = document.createElement('div');
  actionRow.className = 'd52-hero-row';
  const heroActions = document.createElement('div');
  heroActions.className = 'd52-hero-actions';
  heroActions.setAttribute('role','group');
  heroActions.setAttribute('aria-label','Ações da pílula selecionada');
  E('g39-open').before(actionRow);
  actionRow.append(E('g39-open'),heroActions);
  function syncActions(item) {
    heroActions.replaceChildren();
    if (!item) return;
    for (const source of item.card.querySelectorAll('.tab-card-actions button:not([hidden])')) {
      const button = source.cloneNode(true);
      button.removeAttribute('id');
      // Avoid delegated download/TTS handlers: use original native card action.
      button.removeAttribute('data-action');
      button.removeAttribute('data-pill-action');
      button.setAttribute('data-tts-ignore','');
      button.addEventListener('click', event => {
        event.preventDefault(); event.stopPropagation();
        if (!source.isConnected || source.disabled) return;
        source.click();
        // Copy feedback is updated asynchronously on the original control.
        const sync = () => {if(button.isConnected){button.replaceChildren(...[...source.childNodes].map(node=>node.cloneNode(true))); button.className=source.className; button.setAttribute("aria-pressed",source.getAttribute("aria-pressed")||"false");button.setAttribute('aria-label',source.getAttribute('aria-label')||source.title);}};
        sync(); setTimeout(sync,150); setTimeout(sync,1200);
      });
      heroActions.append(button);
    }
  }
  const colors = ['#81d8d0','#9eb7ff','#ffd59a','#bfa0ee','#a7ffcf','#ff8e9e'];
  let items = [], selected = -1, version = 0, timer = 0, observer = null;
  let thumbObserver = null;
  const thumbFrames = new WeakMap();
  const prefix = 'data:text/html;charset=utf-8,';
  const previewKey = 'ifsw:d59:thumbnails';
  let previews = false, thumbEpoch = 0, readData = null;
  try { previews = localStorage.getItem(previewKey) === 'on'; } catch {}
  const eye = document.createElement('button');
  eye.type='button'; eye.className='d59-preview-toggle';
  eye.setAttribute('data-tts-ignore','');
  function paintEye(){
    eye.setAttribute('aria-pressed',String(previews));
    eye.title=previews?'Desativar prévias (modo leve)':'Ativar thumbnails e Hero';
    eye.setAttribute('aria-label',eye.title);
    eye.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'+(previews?'':'<path d="M3 3l18 18"/>')+'</svg>';
  }
  E('tabCategories').append(eye);paintEye();
  function clearThumbs(){
    ++thumbEpoch; thumbObserver?.disconnect();
    for(const card of grid.querySelectorAll('.tab-card')){
      card.querySelector('.d48-thumb')?.remove();
      card.querySelector('.tab-pill-cover')?.classList.remove('d48-has-thumb');
      thumbFrames.delete(card);
    }
  }
  eye.addEventListener('click',()=>{
    previews=!previews;try{localStorage.setItem(previewKey,previews?'on':'off');}catch{}
    paintEye();clearThumbs();select(selected,true);queueThumbs();
  });
  const listen = document.createElement('button');
  listen.type='button';listen.className='tab-action d59-listen';listen.title='Ouvir documento';
  listen.setAttribute('aria-label',listen.title);listen.setAttribute('data-tts-ignore','');
  listen.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 14v-3a9 9 0 0 1 18 0v3M3 13h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm18 0h-3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/></svg>';
  function listenState(){
    const on=!!readData&&window.KOBLLUX?.state?.reading&&(window.KOBLLUX?.readingSourceKey?.()===readData.key || (window.KOBLLUX?.readingSessionId?.()===C.state.currentSwitcherWin?.id && window.KOBLLUX?.readingTabId?.()===readData.item.tab?.id && !!readData.item.tab?.id));
    listen.setAttribute('aria-pressed',String(!!on));listen.title=on?'Parar leitura':'Ouvir documento';listen.setAttribute('aria-label',listen.title);
  }
  listen.addEventListener('click',()=>{
    if(!readData)return;
    if(listen.getAttribute('aria-pressed')==='true'){window.KOBLLUX?.stopSpeech();listenState();return;}
    const {text,item,key}=readData;
    if(!window.DualTTS?.get()){window.toast?.('Ative o TTS primeiro.');return;}
    const doc=new DOMParser().parseFromString(window.KOBBeauty.markdownToHTML(window.KOBBeauty.convertSourceToMD(text)),'text/html');
    doc.querySelectorAll('script,style,button,input,textarea,[data-tts-ignore]').forEach(n=>n.remove());
    const blocks=[...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,td,th')].map(n=>window.KOBBlockTools.text(n)).filter(Boolean);
    if(!blocks.length&&doc.body.textContent.trim())blocks.push(doc.body.textContent.trim());
    const win=C.state.currentSwitcherWin;
    const tab=win&&C.getTabData(win).tabs.find(t=>t.id===item.tab?.id||t.docId&&t.docId===item.card.dataset.docId);
    const ok=window.KOBLLUX?.readStoredBlocks?.(blocks,key,tab?win:null,tab||null);
    if(!ok)window.toast?.('Não foi possível iniciar a leitura.');
    listenState();
  });
  setInterval(()=>{if(!document.hidden&&listen.isConnected)listenState();},350);
  const mode = () => document.documentElement.dataset.theme || 'night';
  function decode(url) {
    try { return url?.startsWith(prefix) ? decodeURIComponent(url.slice(prefix.length)) : ''; }
    catch { return ''; }
  }
  function rawModule(url) {
    try {
      const path = new URL(url, document.baseURI).pathname;
      if (!path.includes('/apps/universo/')) return '';
      return payloads[path.split('/').pop().replace(/\.html$/i,'')] || '';
    } catch { return ''; }
  }
  function clear() {
    observer?.disconnect(); observer = null;
    mirror.replaceChildren();
  }
  function safeMirror(raw, beauty, showTools = false) {
    // Template is inert. No scripts, interactive controls or remote requests in the preview.
    const template = document.createElement('template');
    template.innerHTML = String(raw).slice(0, 1500000);
    if (showTools && beauty) {
      const header = template.content.querySelector('.d68-sticky-tools');
      const row = header?.querySelector('.root-mini-dots');
      if (row) window.Delta41Document?.placeSpeechIcons(header, row);
    }
    const chrome = '.root-mini-dots,.soneto-dot-root,.d41-book-tools,.d68-sticky-tools';
    template.content.querySelectorAll('script,iframe,object,embed,link,meta,base,form,video,audio,source,button,input,textarea,select,[data-tts-ignore],.copy-hint').forEach(node => {
      if (showTools && beauty && node.closest(chrome) && (node.tagName==='BUTTON' || node.matches(chrome))) {
        if (node.tagName==='BUTTON') node.disabled=true;
        return;
      }
      node.remove();
    });
    for (const node of template.content.querySelectorAll('*')) {
      for (const attr of [...node.attributes]) {
        if (/^on/i.test(attr.name) || ['href','xlink:href','srcset','action','formaction','ping','autofocus','poster','srcdoc'].includes(attr.name) || (attr.name === 'src' && !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(attr.value))) node.removeAttribute(attr.name);
      }
    }
    const theme = ['day','night','sunset'].includes(mode()) ? mode() : 'night';
    template.content.querySelectorAll('style[data-ifsw-beauty-css]').forEach(n=>n.remove());
    if (beauty) template.content.querySelectorAll('.book-name,.doc-workspace-acc,.d41-workspace'+(showTools?'':','+chrome)).forEach(n=>n.remove());
    const css = beauty ? (window.KOBBeauty?.css || '') : '';
    return `<!doctype html><html lang="pt-BR" data-theme="${theme}" ${beauty ? 'data-ifsw-beauty="preview"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'"><style>${css}\nhtml,body{margin:0;min-height:100%;overflow:hidden;font-family:system-ui}body{overflow-wrap:anywhere}.wrap{padding:8px 12px!important;margin-top:0!important}.md{font-size:14px;margin-top:0!important} .md > :first-child{margin-top:0!important}${beauty && showTools ? '\n' + (window.Delta41Document?.layoutCSS || '') + '\n.wrap{padding-inline:0!important}' : ''}</style></head><body>${template.innerHTML}</body></html>`;
  }
  function showMirror(raw, beauty) {
    clear();
    const frame = document.createElement('iframe');
    frame.title = 'Preview estático da aba';
    frame.setAttribute('sandbox','');
    frame.setAttribute('tabindex','-1');
    frame.srcdoc = safeMirror(raw, beauty, true);
    mirror.append(frame);
    const resize = () => { frame.style.transform = `scale(${Math.max(.1,mirror.clientWidth/390)})`; };
    resize();
    if (window.ResizeObserver) { observer = new ResizeObserver(resize); observer.observe(mirror); }
  }
  function sniff(name, text) {
    if (/\.(md|markdown)$/i.test(name)) return 'md';
    if (/\.txt$/i.test(name)) return 'txt';
    if (/\.html?$/i.test(name)) return 'html';
    return C.nebula?.detect?.(text) || 'txt';
  }
  async function source(item, render = previews) {
    let tab = item.tab, doc = null;
    const id = tab?.docId || item.card.dataset.docId;
    if (id) { try { doc = await C.vault.get(id); } catch {} }
    const text = doc?.text ?? tab?.originalText;
    const format = doc?.format || tab?.format || (text != null ? sniff(doc?.name || item.title,text) : '');
    if (typeof text === 'string' && ['md','markdown','txt','text'].includes(format)) {
      const html = render ? window.Delta41Document.render(text.slice(0,24000),doc?.name || item.title,format,doc?.renderOptions || {}) : '';
      return {raw:html, beauty:true, kind:'document', format, text};
    }
    if (typeof text === 'string' && format === 'html') return {raw:render?text:'',beauty:false,kind:'document',format};
    const raw = decode(tab?.url) || rawModule(tab?.url) || payloads[item.card.dataset.moduleId] || '';
    if (!raw) return {raw:'',kind:'url',format:''};
    const beauty = /data-ifsw-beauty\s*=/.test(raw);
    return {raw:render?raw:'',beauty,kind:tab?.kind === 'document' || beauty ? 'document' : 'html',format};
  }
  async function select(index, force = false) {
    if (!overlay.classList.contains('open')) return;
    if (index === selected && !force) return;
    selected = index;
    const generation = ++version;
    clear();
    const item = items[index];
    items.forEach((row,i) => row.card.classList.toggle('g39-picked',i===index));
    E('g39-open').disabled = !item;
    readData=null;
    syncActions(item);
    const count = E('tabRailCount');
    const railName = E('d54-selected-title');
    if (count) count.textContent = `${item ? index + 1 : 0} / ${items.length}`;
    if (railName) { railName.textContent = item?.title || ''; railName.title = railName.textContent; }
    // Keep the title hidden while the selected source is being classified.
    hero.dataset.documentPreview = 'true';
    E('g39-title').textContent = item?.title || 'Almas Líber';
    E('g39-desc').textContent = item?.description || 'Escolha uma pílula ou explore o Universo.';
    hero.dataset.kind = 'url';
    hero.dataset.active = String(!!item?.card.classList.contains('active'));
    if (!item) return;
    hero.style.setProperty('--g39-color',colors[index % colors.length]);
    try {
      const data = await source(item);
      if (generation !== version || !overlay.classList.contains('open')) return;
      hero.dataset.kind = data.kind;
      hero.dataset.documentPreview = String(data.beauty === true || /^(md|markdown|txt|text)$/i.test(data.format || '')); 
      if (typeof data.text==='string' && /^(md|markdown|txt|text)$/i.test(data.format||'')) {
        readData={text:data.text,item,key:item.tab?.id || item.card.dataset.docId || item.key};
        heroActions.append(listen);listenState();
      }
      if (data.raw && previews) showMirror(data.raw,data.beauty);
      else {
        const icon = item.card.querySelector('.tab-favicon');
        if (icon) {
          const art = icon.cloneNode(true);
          art.classList.add('d49-hero-icon');
          mirror.append(art);
          const update = () => {
            if (generation !== version || !art.isConnected) return;
            art.replaceChildren(...[...icon.childNodes].map(node => node.cloneNode(true)));
          };
          observer = new MutationObserver(update);
          observer.observe(icon, {childList:true,subtree:true,attributes:true});
        }
      }
      if (data.beauty) E('g39-desc').textContent = `${(data.format || 'DOC').toUpperCase()} · Nébula Beauty · prévia estática`;
    } catch { if (generation === version) E('g39-desc').textContent = 'Prévia indisponível. A aba permanece acessível.'; }
  }
  function queueThumbs() {
    thumbObserver?.disconnect();
    if(!previews)return;
    const epoch=thumbEpoch;
    async function paint(card) {
      if (thumbFrames.has(card)) return;
      const item = items.find(row => row.card === card);
      const cover = card.querySelector('.tab-pill-cover');
      if (!item || !cover) return;
      thumbFrames.set(card, true);
      try {
        const data = await source(item);
        if (!previews || epoch!==thumbEpoch || !data.raw || !card.isConnected || !overlay.classList.contains('open')) { thumbFrames.delete(card); return; }
        const box = document.createElement('span');
        box.className = 'd48-thumb';
        box.setAttribute('aria-hidden', 'true');
        const frame = document.createElement('iframe');
        frame.setAttribute('sandbox', '');
        frame.tabIndex = -1;
        frame.title = 'Miniatura estática';
        frame.srcdoc = safeMirror(data.raw, data.beauty);
        box.append(frame);
        cover.append(box);
        frame.style.transform = `scale(${Math.max(.1, box.clientWidth / 390)})`;
        cover.classList.add('d48-has-thumb');
      } catch { thumbFrames.delete(card); }
    }
    if ('IntersectionObserver' in window) {
      thumbObserver = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) { thumbObserver.unobserve(entry.target); paint(entry.target); }
      }, {root:grid, rootMargin:'0px 120px'});
      items.forEach(item => thumbObserver.observe(item.card));
    } else items.slice(0,4).forEach(item => paint(item.card));
  }
  function refresh() {
    if (!overlay.classList.contains('open')) return;
    const win = C.state.currentSwitcherWin;
    const data = win ? C.getTabData(win) : {tabs:[],activeId:null};
    const previous = items[selected]?.key;
    ++thumbEpoch;
    items = [...grid.querySelectorAll(':scope > .tab-card')].map((card,i) => {
      const tab = data.tabs.find(t => t.id === card.dataset.tabId) || (card.dataset.symbolUrl ? {url:card.dataset.symbolUrl} : null);
      const title = card.querySelector('.tab-title')?.textContent || 'Pílula';
      card.style.setProperty('--g39-color',colors[i % colors.length]);
      const description = card.dataset.kind === 'document' ? 'Documento · Beauty' : 'Aplicativo';
      return {card,tab,title,description,key:card.dataset.tabId || card.dataset.docId || card.dataset.moduleId || title};
    });
    let index = items.findIndex(row => row.key === previous);
    if (index < 0) index = items.findIndex(row => row.tab?.id === data.activeId || row.card.classList.contains('active'));
    select(items.length ? Math.max(0,index) : -1,true);
    queueThumbs();
  }
  new MutationObserver(refresh).observe(grid,{childList:true});
  new MutationObserver(() => {
    if (overlay.classList.contains('open')) refresh();
    else { ++version; clear(); clearThumbs(); readData=null; items=[]; selected=-1; }
  }).observe(overlay,{attributes:true,attributeFilter:['class']});
  grid.addEventListener('scroll',() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const bounds=grid.getBoundingClientRect(),mid=bounds.left+bounds.width/2;
      let best=-1,distance=Infinity;
      items.forEach((item,i) => { const r=item.card.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-mid);if(d<distance){distance=d;best=i;} });
      select(best);
    },100);
  },{passive:true});
  grid.addEventListener('focusin',e => { const i=items.findIndex(item=>item.card.contains(e.target));if(i>=0)select(i); });
  E('g39-open').onclick=()=>items[selected]?.card.querySelector('.tab-card-main')?.click();
  window.addEventListener('dual:theme-change',()=>{
    clearThumbs();
    select(selected,true); queueThumbs();
  });
  const symbolHost = E('symbol-buttons-container');
  if (symbolHost) new MutationObserver(records => {
    if (!overlay.classList.contains('open') || E('tabCategories').querySelector('[data-tab-filter="symbols"]')?.getAttribute('aria-pressed') !== 'true') return;
    if (records.some(r => r.type === 'childList')) {
      const win = C.state.currentSwitcherWin;
      if (win) C.renderTabSwitcher(win);
    }
  }).observe(symbolHost, {childList:true,subtree:true});
  window.Delta47Gallery={refresh,select};
})();


