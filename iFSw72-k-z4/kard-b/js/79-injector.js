
/* Δ48 · Isolated Fusion. Source and configuration survive reload; child runtime is independent. */
(() => {
  'use strict';
  const C = window.IFSWCore;
  const $ = id => document.getElementById(id);
  const dialog = $('d41-injector');
  const host = $('inject-here');
  const storageKey = 'ifsw:d48:fusion'+C.namespace;
  const assetKey = 'fusion48/state'+C.namespace;
  const batches = new Map();
  let sourceTitle = 'HTML injetado';
  let serial = 0;
  let storageWrites=Promise.resolve();
  let lastChange=0;
  function persist() {
    const records=[...batches.values()].map(b=>b.record);
    const savedAt=Date.now();lastChange=savedAt;
    let localOK=false;
    try{localStorage.setItem(storageKey,JSON.stringify(records));localStorage.setItem(storageKey+':time',String(savedAt));localOK=true;}catch{}
    storageWrites=storageWrites.catch(()=>{}).then(async()=>{
      try{await C.assets50.saveAll([{id:assetKey,kind:'state',savedAt,records}]);return true;}
      catch(e){if(!localOK)window.toast?.('Fusão ativa · armazenamento indisponível.');return localOK;}
    });
    return localOK;
  }
  function inspect(html) {
    const doc = new DOMParser().parseFromString(String(html), 'text/html');
    return {styles:doc.querySelectorAll('style').length, links:doc.querySelectorAll('link[rel~="stylesheet"]').length, scripts:doc.querySelectorAll('script').length, elements:doc.body.children.length};
  }
  function build(record) {
    const doc = new DOMParser().parseFromString(record.html, 'text/html');
    doc.querySelectorAll('base,meta[http-equiv]').forEach(n => n.remove());
    if (!record.styles) doc.querySelectorAll('style,[style]').forEach(n => n.matches('style') ? n.remove() : n.removeAttribute('style'));
    if (!record.links) doc.querySelectorAll('link[rel~="stylesheet"]').forEach(n => n.remove());
    if (!record.scripts) {
      doc.querySelectorAll('script').forEach(n => n.remove());
      for (const n of doc.querySelectorAll('*')) for (const a of [...n.attributes]) if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
    }
    const base = doc.createElement('base');
    base.href = document.baseURI;
    doc.head.prepend(base);
    const theme = document.documentElement.dataset.theme || 'night';
    doc.documentElement.dataset.theme = theme;
    doc.body.dataset.mode = theme;
    const style = doc.createElement('style');
    style.textContent = 'html:root,html:root body{background:transparent!important;background-color:transparent!important;background-image:none!important;}';
    doc.head.append(style);
    for (const n of [doc.documentElement,doc.body]) {
      n.style.setProperty('background','transparent','important');
      n.style.setProperty('background-image','none','important');
      n.style.setProperty('color-scheme', theme === 'day' || theme === 'light' ? 'light' : 'dark');
    }
    return '<!doctype html>' + doc.documentElement.outerHTML;
  }
  function attach(record) {
    const section = document.createElement('section');
    section.className = 'd48-fusion';
    section.dataset.fusionBatch = record.id;
    const header = document.createElement('header');
    const title = document.createElement('strong');
    title.textContent = record.title;
    const fold = document.createElement('button');
    fold.type = 'button';
    const frame = document.createElement('iframe');
    frame.title = record.title;
    frame.setAttribute('sandbox', record.scripts ? 'allow-scripts allow-forms' : '');
    frame.srcdoc = build(record);
    function paint() { frame.hidden = !!record.collapsed; fold.textContent = record.collapsed ? 'Mostrar' : 'Recolher'; fold.setAttribute('aria-expanded',String(!record.collapsed)); }
    fold.onclick = () => { record.collapsed = !record.collapsed; paint(); persist(); };
    const transfer = document.createElement('button');
    transfer.type = 'button';
    transfer.className = 'd48-send-session';
    transfer.textContent = 'Enviar pra Session Window';
    transfer.title = 'Abre uma cópia deste app como aba na sessão';
    transfer.addEventListener('click', async () => {
      transfer.disabled = true;
      try {
        if (!C.state.booted) {
          const loaded = await new Promise(resolve => {
            const onReady = () => { clearTimeout(timer); resolve(true); };
            const timer = setTimeout(() => {
              window.removeEventListener('ifsw:ready',onReady); resolve(false);
            },3500);
            window.addEventListener('ifsw:ready',onReady,{once:true});
          });
          if (!loaded && !C.state.booted) throw new Error('A Session Window ainda tá carregando.');
        }
        if (!section.isConnected) return;
        const frameHtml = build(record);
        const url = 'data:text/html;charset=utf-8,' + encodeURIComponent(frameHtml);
        let win = C.state.activeWindow;
        if (!win?.isConnected || !C.stackWrap.contains(win)) {
          win=C.getWin(C.createSessionWindow({src:'about:blank', title:'Apps do Kard'}));
        }
        if (!win) throw new Error('Não encontrei uma Session Window.');
        const tabs=C.getTabData(win).tabs;
        const same=tabs.find(tab => tab.url === url && tab.title === record.title);
        if(same) C.setActiveTab(win,same.id);
        else if (tabs.length===1 && tabs[0].url==='about:blank') {
          Object.assign(tabs[0],{url,title:record.title,kind:'document',format:'html',originalText:frameHtml});
          C.setActiveTab(win,tabs[0].id);
        } else if (!C.addTabs(win,[{url,title:record.title,kind:'document',format:'html',originalText:frameHtml}]).length) {
          throw new Error('Não consegui criar a aba.');
        }
        C.closeTabSwitcher();
        C.scheduleSave();
        window.toast?.('App aberto na Session Window.');
      } catch (error) {
        window.toast?.(error.message || 'Não consegui enviar o app.');
      } finally { transfer.disabled=false; }
    });
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = '×'; close.title = 'Remover fusão';
    close.onclick = () => undo(record.id);
    header.append(title,fold,transfer,close); section.append(header,frame); host.append(section);
    batches.set(record.id,{record,section,frame}); paint();
  }
  async function mount(html, options = {}) {
    if (!String(html).trim()) throw Error('Informe um HTML.');
    const record = {id:'fusion48-'+Date.now()+'-'+(++serial), title:options.title || 'HTML injetado', html:String(html), styles:options.styles!==false, links:options.links!==false, scripts:options.scripts===true && options.trusted===true, collapsed:false};
    attach(record);
    const saved = persist();
    return {id:record.id, inserted:1, skipped:[], scripts:[], saved};
  }
  function undo(id) {
    const batch = batches.get(id);
    if (!batch) return false;
    batch.section.remove(); batches.delete(id); persist();
    return true;
  }
  window.Delta41Injector = {inspect,mount,undo,list:()=>[...batches.keys()]};
  try {
    const records = JSON.parse(localStorage.getItem(storageKey) ?? localStorage.getItem('ifsw:d48:fusion') ?? '[]');
    if (Array.isArray(records)) for (const r of records) if (r && typeof r.html==='string' && typeof r.id==='string' && !batches.has(r.id)) attach(r);
  } catch { window.toast?.('Não foi possível restaurar as fusões.'); }
  // A versão mais recente vence; nunca restaura sobre uma edição feita durante o boot.
  (async()=>{
    try{
      const stored=await C.assets50.get(assetKey) || (!localStorage.getItem(storageKey+':time') ? await C.assets50.get('fusion48/state') : null);
      const localTime=Number(localStorage.getItem(storageKey+':time')||0);
      if(lastChange||!stored||stored.savedAt<=localTime||!Array.isArray(stored.records))return;
      for(const b of batches.values())b.section.remove();batches.clear();
      for(const r of stored.records)if(r&&typeof r.html==='string'&&typeof r.id==='string'&&!batches.has(r.id))attach(r);
    }catch(e){console.warn('Δ50 fusion restore:',e);}
  })();
  async function tabSource(tab) {
    if (typeof tab.originalText === 'string' && tab.format === 'html') return tab.originalText;
    if (tab.docId) { try { const doc = await C.vault.get(tab.docId); if (doc && (doc.format==='html' || /\.html?$/i.test(doc.name))) return doc.text; } catch {} }
    if (tab.url?.startsWith('data:text/html;charset=utf-8,') && (!tab.format || tab.format==='html')) {
      try { const raw=decodeURIComponent(tab.url.slice('data:text/html;charset=utf-8,'.length)); if (!/data-ifsw-beauty\s*=/.test(raw)) return raw; } catch {}
    }
    // Local built-in HTML modules only, not remote arbitrary URLs.
    try { const url=new URL(tab.url,document.baseURI); if (url.origin===location.origin && url.pathname.includes('/apps/') && /\.html?$/i.test(url.pathname)) { const res=await fetch(url); if(res.ok)return await res.text(); } } catch {}
    return '';
  }
  function renderTabs() {
    const rail = $('d48-inject-tabs'); rail.replaceChildren();
    for (const win of C.stackWrap.querySelectorAll(':scope > .session-window')) {
      const data=C.getTabData(win);
      for (const tab of data.tabs) {
        if (!(tab.format==='html' || /\.html?(?:$|[?#])/i.test(tab.url||'') || (!tab.format && tab.url?.startsWith('data:text/html;charset=utf-8,')))) continue;
        const b=document.createElement('button'); b.type='button'; b.textContent=(tab.title||'HTML')+' · HTML';
        b.onclick=async()=>{b.disabled=true; try { const raw=await tabSource(tab); if (!raw) throw Error('Original HTML indisponível. Importe o arquivo.'); sourceTitle=tab.title||'HTML'; $('d41-inject-source').value=raw; $('d41-inject-status').textContent='Original selecionado. Clique em Injetar.'; } catch(e){$('d41-inject-status').textContent=e.message;} finally {b.disabled=false;} };
        rail.append(b);
      }
    }
    if (!rail.children.length) rail.textContent='Nenhuma aba HTML local disponível.';
  }
  $('d41-inject-open').onclick=()=>{renderTabs();dialog.showModal();};
  $('d41-inject-close').onclick=()=>dialog.close();
  $('d41-inject-file').onchange=async event=>{const file=event.target.files[0];if(file){sourceTitle=file.name;$('d41-inject-source').value=await file.text();}event.target.value='';};
  $('d41-inject-inspect').onclick=()=>{$('d41-inject-status').textContent=JSON.stringify(inspect($('d41-inject-source').value),null,2);};
  const undoButton=$('d41-inject-undo');
  undoButton.disabled=!batches.size;
  $('d41-inject-run').onclick=async()=>{
    const button=$('d41-inject-run'); button.disabled=true;
    try {
      const scripts=$('d41-inject-scripts').checked;
      if(scripts&&!confirm('Executar scripts dentro do iframe isolado? Use somente conteúdo confiável.'))return;
      const result=await mount($('d41-inject-source').value,{title:sourceTitle, styles:$('d41-inject-styles').checked,links:$('d41-inject-links').checked,scripts,trusted:scripts});
      undoButton.disabled=false;
      $('d41-inject-status').textContent=result.saved?'Fusão isolada e salva.':'Fusão isolada; armazenamento indisponível.';
      dialog.close();
      host.scrollIntoView({block:'start',behavior:'smooth'});
    }catch(e){$('d41-inject-status').textContent=e.message;}finally{button.disabled=false;}
  };
  undoButton.onclick=()=>{const id=[...batches.keys()].at(-1);if(id)undo(id);undoButton.disabled=!batches.size;};
  window.addEventListener('ifsw:tabs-change',()=>{if(dialog.open)renderTabs();});
})();

