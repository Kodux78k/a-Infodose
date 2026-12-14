



/* Direct SRC · trusted local apps only · Blob lifetime + opaque-origin fallback */
(function(){'use strict';const C=window.IFSWCore,entries=new Map();
function clear(f){const old=entries.get(f);if(old){URL.revokeObjectURL(old.url);entries.delete(f);}}
function child(token,makeTools,beauty){const tools=makeTools();let nodes=[],marked=null;
 const norm=v=>({dark:'night',night:'night',light:'day',day:'day',sunset:'sunset'})[String(v||'').toLowerCase()]||null;
 const fromMeta=v=>({'#000':'night','#000000':'night','#0b1020':'night','#fff':'day','#ffffff':'day','#f4f4f4':'day','#d0e9ff':'day','#fb923c':'sunset'})[String(v||'').toLowerCase()]||null;
 const snap=()=>[document.documentElement?.dataset.theme||'',document.body?.dataset.theme||'',document.querySelector('meta[name="theme-color"]')?.content||'',document.body?.dataset.mode||''];let prev=[],themeReady=false;
 function applyTheme(mode){const m=norm(mode);if(!m)return;const d=document.documentElement,b=document.body;const mapped=v=>['dark','light'].includes(v)?(m==='day'?'light':'dark'):m;if(window.DualTheme?.set&&window.DualTheme.get?.()!==m)window.DualTheme.set(m);else{if(d.dataset.theme||beauty)d.dataset.theme=mapped(d.dataset.theme);if(b?.dataset.theme)b.dataset.theme=mapped(b.dataset.theme);if(b?.dataset.mode)b.dataset.mode=mapped(b.dataset.mode);const meta=document.querySelector('meta[name="theme-color"]');if(meta&&fromMeta(meta.content))meta.content=({night:'#0b1020',day:'#d0e9ff',sunset:'#fb923c'})[m];}prev=snap();themeReady=true;}
 function watchTheme(){prev=snap();new MutationObserver(()=>{const next=snap();if(themeReady){for(let i=0;i<next.length;i++){if(next[i]===prev[i])continue;const mode=i===2?fromMeta(next[i]):norm(next[i]);if(mode){parent.postMessage({type:'IFSW_THEME_REQUEST',token,theme:mode},'*');break;}}}prev=next;}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-theme','data-mode','content']});parent.postMessage({type:'IFSW_THEME_READY',token},'*');}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchTheme,{once:true});else watchTheme();
 const audioKinds=['tts','sfx'], audioState={};
 const dotFor=k=>document.querySelector(k==='tts'?'#tts-dot,.card-tts-dot':'#sfx-dot,.card-sfx-dot');
 const bool=v=>v===true||v==='true'||v==='on'?true:v===false||v==='false'||v==='off'?false:null;
 let audioReady=false,applyingAudio=false;
 function applyAudio(values){
   applyingAudio=true;
   try{
     for(const k of audioKinds){
       const on=values[k];if(typeof on!=='boolean')continue;
       const ctl=k==='tts'?window.DualTTS:window.DualSFX;
       if(ctl?.set&&ctl.get?.()!==on)ctl.set(on);
       document.documentElement.dataset[k]=on?'on':'off';
       if(document.body?.hasAttribute('data-'+k))document.body.dataset[k]=on?'on':'off';
       const dot=dotFor(k);
       if(dot){dot.dataset[k+'Active']=String(on);dot.setAttribute('aria-pressed',String(on));}
       if(!on&&k==='tts')window.speechSynthesis?.cancel?.();
       audioState[k]=on;
     }
   }finally{applyingAudio=false;audioReady=true;}
 }
 function sendAudio(k,on){
   if(!audioReady||applyingAudio||typeof on!=='boolean'||audioState[k]===on)return;
   audioState[k]=on;
   parent.postMessage({type:'IFSW_AUDIO_REQUEST',token,kind:k,enabled:on},'*');
 }
 function watchAudio(){
   for(const k of audioKinds)addEventListener('dual:'+k+'-change',e=>sendAudio(k,bool(e.detail?.enabled)));
   new MutationObserver(records=>{
     for(const k of audioKinds){
       const dot=dotFor(k);
       const record=records.slice().reverse().find(r=>(r.attributeName==='data-'+k&&(r.target===document.documentElement||r.target===document.body))||
         r.target===dot&&(r.attributeName==='aria-pressed'||r.attributeName==='data-'+k+'-active'));
       if(record)sendAudio(k,bool(record.target.getAttribute(record.attributeName)));
     }
   }).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['data-tts','data-sfx','data-tts-active','data-sfx-active','aria-pressed']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchAudio,{once:true});else watchAudio();


 function mark(i,color){if(marked){marked.style.outline=marked.__ifswOutline||'';marked.style.outlineOffset=marked.__ifswOffset||'';marked=null;}const n=nodes[i];if(n){marked=n;n.__ifswOutline=n.style.outline;n.__ifswOffset=n.style.outlineOffset;n.style.outline='2px solid '+color;n.style.outlineOffset='2px';}}
 addEventListener('message',e=>{const d=e.data;if(e.source!==parent)return;if(d?.type==='IFSW_AUDIO_SYNC'&&d.token===token){applyAudio(d);return;}if(beauty&&d?.type==='IFSW_D62_SONETO'&&d.token===token){document.querySelectorAll('[data-action=soneto]').forEach(b=>{b.classList.toggle('soneto-playing',!!d.playing);b.setAttribute('aria-pressed',String(!!d.playing));});return;}if(d?.type==='IFSW_THEME_SYNC'&&d.token===token){applyTheme(d.theme);return;}if(d?.type==='IFSW_BLOCK_MARK'&&d.token===token)mark(d.index,d.color);
 if (beauty && d?.type === 'IFSW_D55_ACTION' && d.token === token) {
   if (d.action === 'd41_workspace') {
     const panel = document.querySelector('.doc-workspace-acc') || document.querySelector('.d41-workspace');
     if (panel) {
       if (panel.tagName === 'DETAILS') panel.open = !panel.open;
       else panel.hidden = !panel.hidden;
       if (panel.open || !panel.hidden) panel.scrollIntoView({block:'nearest'});
     }
     return;
   }
   if (d.action === 'meta') {
     const root=document.getElementById('root');if(!root)return;
     const meta=root.querySelector('[data-layer="meta"]');if(!meta)return;
     const on=root.dataset.d59Meta!=='on';root.dataset.d59Meta=on?'on':'off';
     root.classList.toggle('filter-active',on);
     root.querySelectorAll('[data-layer]').forEach(n=>n.classList.toggle('layer-hidden',on&&n.dataset.layer!=='meta'));
     return;
   }
   if (d.action === 'd41_read' || d.action === 'soneto') {
     nodes = tools.scan(document);
     const blocks = nodes.map(tools.text).filter(Boolean);
     parent.postMessage({type:'IFSW_BEAUTY_ACTION',token,action:d.action,blocks,text:blocks.join('\n\n')},'*');
   }
   return;
 }
if(beauty&&d?.type==='IFSW_BOOK_THEME'&&d.token===token){document.documentElement.dataset.theme=d.theme;for(const [k,v] of [['--grad-a',d.primary],['--grad-b',d.secondary]])if(v)document.documentElement.style.setProperty(k,v);}if(beauty&&d?.type==='IFSW_BOOK_NAV'){if(d.action==='top')scrollTo({top:0,behavior:'smooth'});else if(d.action==='next')Array.from(document.querySelectorAll('h1,h2,h3,h4')).find(x=>x.getBoundingClientRect().top>100)?.scrollIntoView({behavior:'smooth'});}});
 document.addEventListener('click',e=>{if(!e.isTrusted)return;const el=e.target;if(!el?.closest)return;const tabTog=beauty&&el.closest('[data-tabelista-toggle]');
if(tabTog){e.preventDefault();const card=tabTog.closest('.tabelista-card');const isList=card.dataset.tabelistaMode!=='table';card.dataset.tabelistaMode=isList?'table':'list';card.querySelector('.tabelista-list').hidden=isList;card.querySelector('.tabelista-table').hidden=!isList;tabTog.classList.toggle('active',!isList);tabTog.textContent=isList?'▦ Modo Tabela':'🧬 Tabelista · Lista';return;}
const hPrev=beauty&&el.closest('[data-html-preview]');
if(hPrev){e.preventDefault();const pre=hPrev.closest('pre');const box=pre.querySelector('.html-sandbox-box');box.hidden=!box.hidden;hPrev.classList.toggle('active',!box.hidden);if(!box.hidden){const ta=pre.querySelector('.html-editor-ta');const codeEl=pre.querySelector('code');box.querySelector('iframe').srcdoc=(ta&&ta.value)?ta.value:codeEl.textContent;}return;}
const hEdit=beauty&&el.closest('[data-html-editor]');
if(hEdit){e.preventDefault();const pre=hEdit.closest('pre');const ebox=pre.querySelector('.html-editor-box');const ta=ebox.querySelector('textarea');const codeEl=pre.querySelector('code');ebox.hidden=!ebox.hidden;hEdit.classList.toggle('active',!ebox.hidden);if(!ebox.hidden&&!ta.dataset.wired){ta.value=codeEl.textContent;ta.dataset.wired='1';ta.addEventListener('input',()=>{codeEl.textContent=ta.value;const sbox=pre.querySelector('.html-sandbox-box');if(!sbox.hidden)sbox.querySelector('iframe').srcdoc=ta.value;});}return;}
const layBtn=beauty&&el.closest('[data-layer-filter]');
if(layBtn){e.preventDefault();const f=layBtn.dataset.layerFilter;const root=document.getElementById('root');const all=!f||f==='all';root.classList.toggle('filter-active',!all);root.querySelectorAll('[data-layer]').forEach(n=>n.classList.toggle('layer-hidden',!all&&n.dataset.layer!==f));document.querySelectorAll('[data-layer-filter]').forEach(b=>b.classList.toggle('active-filter',b.dataset.layerFilter===(f||'all')));return;}
const stBtn=beauty&&el.closest('[data-style]');
if(stBtn){e.preventDefault();const st=stBtn.dataset.style;document.documentElement.classList.remove('theme-gold','theme-thermal');if(st==='gold')document.documentElement.classList.add('theme-gold');if(st==='thermal')document.documentElement.classList.add('theme-thermal');return;}
const action=beauty&&el.closest('[data-beauty-copy],[data-sfx],button[data-action]');if(action){e.preventDefault();if(action.dataset.action==='d41_workspace'){const p=document.querySelector('.d41-workspace');if(p){p.hidden=!p.hidden;if(!p.hidden)p.scrollIntoView({block:'nearest'});}return;}if(action.dataset.action==='abrir-tudo'){document.querySelectorAll('details.acc').forEach(d=>d.open=true);return;}if(action.dataset.action==='fechar-tudo'){document.querySelectorAll('details.acc').forEach(d=>d.open=false);return;}if(action.dataset.action==='pdf'){window.print();return;}if(action.dataset.action==='copiar-tudo'){const root=document.getElementById('root');const raw=root?.innerText||'';const chrome=root?.querySelector(':scope > .d68-sticky-tools')?.innerText||'';const t=chrome&&raw.startsWith(chrome)?raw.slice(chrome.length).trimStart():raw;parent.postMessage({type:'IFSW_BEAUTY_ACTION',token,action:'copy',copied:false,text:t},'*');return;}if(action.dataset.action==='soneto'){nodes=tools.scan(document);const blocks=nodes.map(tools.text).filter(Boolean);parent.postMessage({type:'IFSW_BEAUTY_ACTION',token,action:'soneto',blocks,text:blocks.join('\n\n')},'*');return;}const copy=action.hasAttribute('data-beauty-copy');const host=action.parentElement.cloneNode(true);host.querySelectorAll('.copy-hint').forEach(n=>n.remove());const text=copy?(action.parentElement.matches('.list-card')?[...host.querySelectorAll('li')].map(n=>n.textContent.trim()).join('\n'):host.textContent.trim()):'';const msg={type:'IFSW_BEAUTY_ACTION',token,action:copy?'copy':action.hasAttribute('data-sfx')?'sfx':action.dataset.action,desc:action.dataset.sfx||'',label:action.textContent.trim(),text:action.dataset.action==='d41_transform'?document.querySelector('.d41-workspace textarea')?.value||'':action.dataset.action==='md'?tools.scan(document).map(tools.text).join('\n\n'):text,...(action.dataset.action==='d41_read'?{blocks:tools.scan(document).map(tools.text)}:{})};if(copy&&navigator.clipboard?.writeText){navigator.clipboard.writeText(text).then(()=>parent.postMessage({...msg,copied:true},'*'),()=>parent.postMessage(msg,'*'));}else parent.postMessage(msg,'*');return;}if(el.closest(tools.ignore))return;const owner=document.documentElement.dataset.ttsOwner||document.body?.dataset.ttsOwner;if(owner==='document'||(owner!=='session'&&(window.IFSWCore||window.KOBBus||window.DualTTS||window.TrinityTTS)))return;try{if(parent.document)return;}catch(_){}const c=el.closest(tools.controls);if(c){const text=c.hasAttribute('data-speak')?c.getAttribute('data-speak')||c.getAttribute('aria-label')||c.textContent:c.hasAttribute('data-kob-tts')?c.innerText:'';if(text)parent.postMessage({type:'IFSW_DIRECT_CLICK',token,text:String(text)},'*');return;}
 nodes=tools.scan(document);const n=tools.pick(el,nodes);if(!n)return;parent.postMessage({type:'IFSW_DIRECT_BLOCKS',token,blocks:nodes.map(tools.text),index:nodes.indexOf(n)},'*');},true);
}
function syncBeauty(f){const v=entries.get(f);if(!v?.beauty||f.getAttribute('src')!==v.url)return;const l=window.KOBLayers?.current,arch=window.KOBArchRuntime?.config?.();f.contentWindow?.postMessage({type:'IFSW_BOOK_THEME',token:v.token,theme:document.documentElement.dataset.theme||'night',primary:l?.primary||arch?.theme?.primary,secondary:l?.secondary||arch?.theme?.secondary},'*');}
function mount(f,html){clear(f);const doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script[data-ifsw-doc-bridge]').forEach(n=>n.remove());if(!doc.querySelector('base[href]')&&/^(https?:|file:)/.test(document.baseURI)){const base=doc.createElement('base');base.href=document.baseURI;doc.head.prepend(base);}const beauty=doc.documentElement.hasAttribute('data-ifsw-beauty');
if (beauty) doc.querySelectorAll('.doc-workspace-acc,.d41-workspace,[data-action="d41_workspace"]').forEach(n=>n.remove());if(beauty&&window.KOBBeauty&&!doc.querySelector('[data-ifsw-beauty-css]')){const st=doc.createElement('style');st.dataset.ifswBeautyCss='';st.textContent=window.KOBBeauty.css;doc.head.append(st);}if(beauty&&!doc.querySelector('style[data-d52-day-fix]')){
  const style=doc.createElement('style');
  style.dataset.d52DayFix='';
  style.textContent="/* Δ52 — Day only. Applies inside Beauty documents, including restored ones. */\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) {\n  --d52-doc-action-bg: rgba(249, 251, 253, .92);\n  --d52-doc-action-ink: #26374a;\n  --d52-doc-action-border: rgba(40, 60, 82, .18);\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(details.doc-workspace-acc,.d41-workspace,.d41-book-tools) {\n  background: var(--d52-doc-action-bg) !important;\n  color: var(--d52-doc-action-ink) !important;\n  border-color: var(--d52-doc-action-border) !important;\n  box-shadow: none !important;\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.doc-workspace-acc > summary,.ws-body,.ws-sum-hint,.ws-title) {\n  color: var(--d52-doc-action-ink) !important;\n  border-color: var(--d52-doc-action-border) !important;\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.copy-hint,.d41-book-tools button,.d41-workspace button,.doc-workspace-acc .btn,.root-mini-dots .mini-dot,.soneto-dot-root,.tabelista-bar .dopamine-pill,.html-pill-bar .dopamine-pill) {\n  background: var(--d52-doc-action-bg) !important;\n  color: var(--d52-doc-action-ink) !important;\n  border: 1px solid var(--d52-doc-action-border) !important;\n  box-shadow: none !important;\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.doc-workspace-acc .btn.active-filter,.doc-workspace-acc .btn.primary,.root-mini-dots .mini-dot.active-filter,.dopamine-pill.active,.soneto-dot-root.soneto-playing) {\n  background: #d9eaf5 !important;\n  color: #124d72 !important;\n  border-color: #7ba9c3 !important;\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) .d41-workspace textarea {\n  background: #fff9 !important;\n  color: #26374a !important;\n  border-color: var(--d52-doc-action-border) !important;\n}\n";
  doc.head.append(style);
}
if (beauty) {
  doc.querySelectorAll('style[data-d54-actions]').forEach(node => node.remove());
  const style = doc.createElement('style');
  style.dataset.d54Actions = '';
  style.textContent = "/* \u039454 \u2014 global Beauty action language, scoped to document controls. */\nhtml { --d54-action-bg: rgba(255,255,255,.07); --d54-action-ink: var(--ink,#e4ecff); --d54-action-line: rgba(255,255,255,.15); }\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) { --d54-action-bg: rgba(120,140,160,.10); --d54-action-ink:#26374a; --d54-action-line:rgba(60,80,100,.18); }\n.d41-book-tools { display:flex!important; flex-wrap:nowrap!important; gap:6px!important; overflow-x:auto!important; background:transparent!important; backdrop-filter:none!important; padding:6px 2px!important; }\nhtml .d41-book-tools button,html .d41-workspace button,html .doc-workspace-acc .btn,html .copy-hint { flex:0 0 auto; border-radius:999px!important; background:var(--d54-action-bg)!important; color:var(--d54-action-ink)!important; border:1px solid var(--d54-action-line)!important; box-shadow:none!important; }\nhtml .d41-book-tools button { min-height:36px!important; padding:6px 11px!important; font-size:11px!important; }\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.d41-book-tools button,.d41-workspace button,.doc-workspace-acc .btn,.copy-hint) { background:var(--d54-action-bg)!important; color:var(--d54-action-ink)!important; border-color:var(--d54-action-line)!important; }\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.doc-workspace-acc .btn.active-filter,.doc-workspace-acc .btn.primary) { background:#d9eaf5!important; color:#124d72!important; }\n";
  doc.head.append(style);
}
if (beauty) {
  const style = doc.createElement('style');
  style.dataset.d55Contrast = '';
  style.textContent = "/* \u039455 \u00b7 contrast only, preserve component surfaces and action boundaries. */\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.d41-workspace,.doc-workspace-acc) {\n  background: rgba(120,140,160,.06) !important;\n  color: #26374a !important;\n  border: 1px solid rgba(60,80,100,.18) !important;\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.d41-workspace summary,.doc-workspace-acc summary,.ws-title,.ws-sum-hint,.copy-hint,.d41-book-tools button,.doc-workspace-acc .btn) {\n  color: #26374a !important;\n}\nhtml:is([data-theme=\"day\"],[data-theme=\"light\"]) :is(.copy-hint,.d41-workspace button,.doc-workspace-acc .btn,.d41-book-tools button) {\n  border-color: rgba(60,80,100,.22) !important;\n}\n";
  doc.head.append(style);
}
/* Δ60 · Restore the original Soneto corner button, including saved Beauty HTML. */
if (beauty) {
  for (const style of doc.querySelectorAll('style')) {
    if (style.textContent.includes('html[data-d55-header-tools=on] .soneto-dot-root,')) {
      style.textContent = style.textContent.replaceAll(
        'html[data-d55-header-tools=on] .soneto-dot-root,', ''
      );
    }
  }
}
if (beauty && doc.querySelector('.d41-book-tools')) {
  doc.documentElement.dataset.d55HeaderTools = 'on';
  const style = doc.createElement('style');
  style.textContent = 'html[data-d55-header-tools=on] .d41-book-tools,html[data-d55-header-tools=on] .root-mini-dots [data-action=\"copiar-tudo\"]{display:none!important}';
  doc.head.append(style);
}
/* Δ62 · copy restored in the original mini-dots row. */
if (beauty) {
  const row=doc.querySelector('.root-mini-dots');
  if(row){let copy=row.querySelector('[data-action="copiar-tudo"]');if(!copy){copy=doc.createElement('button');copy.type='button';copy.className='mini-dot';copy.dataset.action='copiar-tudo';row.append(copy);}copy.title='Copiar tudo';copy.setAttribute('aria-label',copy.title);copy.innerHTML='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';}
  const style=doc.createElement('style');style.textContent='html[data-d55-header-tools] #root .root-mini-dots [data-action="copiar-tudo"],html #root .root-mini-dots [data-action="copiar-tudo"]{display:inline-grid!important;place-items:center;visibility:visible!important}';doc.head.append(style);
}
/* Δ68 · Reorganiza os nós existentes, inclusive HTML Beauty salvo no Vault. */
if (beauty) {
    const root = doc.querySelector('#root.md');
    const row = root?.querySelector('.root-mini-dots');
    const soneto = root?.querySelector('.soneto-dot-root');
    if (root && row) {
        let sticky = root.querySelector(':scope > .d68-sticky-tools');
        if (!sticky) {
            sticky = doc.createElement('div');
            sticky.className = 'd68-sticky-tools';
            sticky.setAttribute('data-tts-ignore', '');
            root.prepend(sticky);
        }
        if (row.parentElement !== sticky) sticky.prepend(row);
        if (soneto && soneto.parentElement !== row) row.append(soneto);
        // No Classic, mantém a barra de leitura original no mesmo sticky.
        const tools = doc.querySelector('.d41-book-tools');
        if (tools && tools.parentElement !== sticky) sticky.append(tools);
        doc.querySelectorAll('style[data-d68-sticky]').forEach(n => n.remove());
        const style = doc.createElement('style');
        style.dataset.d68Sticky = '';
        style.textContent = "/* Δ68 · Barra sticky nativa dos documentos Beauty (MD/TXT). */\nhtml[data-ifsw-beauty] #root.md { padding-top: 12px !important; }\nhtml[data-ifsw-beauty] #root > .d68-sticky-tools {\n    position: sticky;\n    top: 0;\n    z-index: 30;\n    display: grid;\n    gap: 4px;\n    min-width: 0;\n    padding: 6px 0;\n    margin: 0 0 12px;\n    background: var(--bg, #0b1020);\n    border-bottom: 1px solid var(--list-border, #8799aa44);\n}\nhtml[data-ifsw-beauty] #root .d68-sticky-tools > .root-mini-dots {\n    position: static !important;\n    inset: auto !important;\n    display: flex !important;\n    flex-wrap: nowrap;\n    align-items: center;\n    justify-content: flex-start;\n    gap: 6px;\n    min-width: 0;\n    overflow-x: auto;\n    scrollbar-width: none;\n    padding: 3px 2px;\n    touch-action: pan-x;\n}\nhtml[data-ifsw-beauty] #root .d68-sticky-tools .root-mini-dots > button {\n    flex: 0 0 30px !important;\n    width: 30px !important;\n    height: 30px !important;\n    min-width: 30px !important;\n    min-height: 30px !important;\n    margin: 0 !important;\n}\nhtml[data-ifsw-beauty] #root .d68-sticky-tools .soneto-dot-root {\n    position: static !important;\n    inset: auto !important;\n    margin-left: auto !important;\n}\nhtml[data-ifsw-beauty] #root .d68-sticky-tools > .d41-book-tools {\n    position: static !important;\n    min-width: 0;\n    margin: 0;\n}\nhtml[data-ifsw-beauty] #root .d68-sticky-tools .root-mini-dots::-webkit-scrollbar { display: none; }\n@media print { html[data-ifsw-beauty] #root > .d68-sticky-tools { display: none !important; } }\n";
        doc.head.append(style);
    }
}
const source='<!DOCTYPE html>\n'+doc.documentElement.outerHTML;let runtime=source,token=null;if(true){token=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');const script=doc.createElement('script');script.dataset.ifswDocBridge='';script.textContent='('+child.toString()+')('+JSON.stringify(token)+','+blockTools.toString()+','+JSON.stringify(beauty)+');';doc.head.prepend(script);runtime='<!DOCTYPE html>\n'+doc.documentElement.outerHTML;}const url=URL.createObjectURL(new Blob([runtime],{type:'text/html;charset=utf-8'}));entries.set(f,{url,source,token,beauty});if(beauty)f.addEventListener('load',()=>syncBeauty(f),{once:true});f.setAttribute('sandbox','allow-scripts allow-forms allow-downloads allow-popups');f.src=url;f.removeAttribute('srcdoc');}
C.frameBridge={mount,clear,audio(f){const v=entries.get(f);if(v?.token&&f.getAttribute('src')===v.url)f.contentWindow?.postMessage({
 type:'IFSW_AUDIO_SYNC',token:v.token,tts:window.DualTTS?.get(),sfx:window.DualSFX?.get()
},'*');},sonetoState(f,tabId,playing){const v=entries.get(f);if(v?.beauty&&C.getActiveTab(f.closest('.session-window'))?.id===tabId)f.contentWindow?.postMessage({type:'IFSW_D62_SONETO',token:v.token,playing},'*');},headerAction(f,action){const v=entries.get(f);if(!v?.beauty||f.getAttribute('src')!==v.url||!['d41_read','soneto','meta'].includes(action))return false;if(action==='soneto'&&window.Delta62Soneto){window.Delta62Soneto.toggle(f);return true;}f.contentWindow?.postMessage({type:'IFSW_D55_ACTION',token:v.token,action},'*');return true;},theme(f,theme){const v=entries.get(f);if(v?.token&&f.getAttribute('src')===v.url)f.contentWindow?.postMessage({type:'IFSW_THEME_SYNC',token:v.token,theme},'*');},mark(f,index,color){const v=entries.get(f);if(v?.token)f.contentWindow?.postMessage({type:'IFSW_BLOCK_MARK',token:v.token,index,color},'*');},source:f=>entries.get(f)?.url===f?.getAttribute('src')?entries.get(f)?.source??null:null};
window.addEventListener('message',e=>{const d=e.data;if(!['IFSW_DIRECT_CLICK','IFSW_DIRECT_BLOCKS','IFSW_BEAUTY_ACTION','IFSW_THEME_REQUEST','IFSW_THEME_READY','IFSW_AUDIO_REQUEST'].includes(d?.type))return;if(e.origin!=='null'&&e.origin!==location.origin)return;const pair=[...entries].find(([f,v])=>f.isConnected&&f.contentWindow===e.source&&v.token&&v.token===d.token&&f.getAttribute('src')===v.url);if(!pair)return;const f=pair[0];if(d.type==='IFSW_THEME_READY'){C.frameBridge.theme(f,window.DualTheme?.get()||'night');C.frameBridge.audio(f);return;}
if(d.type==='IFSW_AUDIO_REQUEST'){
 const win=f.closest('.session-window');
 if(!win||win.dataset.suspended==='true'||win.classList.contains('minimized')||typeof d.enabled!=='boolean')return;
 const ctl=d.kind==='tts'?window.DualTTS:d.kind==='sfx'?window.DualSFX:null;
 if(ctl&&ctl.get()!==d.enabled)ctl.set(d.enabled);
 return;
}if(d.type==='IFSW_THEME_REQUEST'){if(window.CobTheme?.normalize(d.theme)&&window.CobTheme.get()!==window.CobTheme.normalize(d.theme))window.CobTheme.set(d.theme);return;}if(d.type==='IFSW_BEAUTY_ACTION'){window.KOBBookActions?.handle(f,d);return;}if(!window.Delta41TTS.allow(f,e))return;try{if(f.contentDocument)return;}catch(_){}const win=f.closest('.session-window');if(!win||win.dataset.suspended==='true'||win.classList.contains('minimized'))return;C.bringToFront(win);C.touchSession(win.id);if(window.DualTTS?.get()&&window.KOBBus?.clickMode!=='off'){if(d.type==='IFSW_DIRECT_BLOCKS'&&Array.isArray(d.blocks)&&d.blocks.every(x=>typeof x==='string')&&Number.isInteger(d.index))window.KOBLLUX?.readRemoteBlocks(f,d.blocks,d.index);else if(typeof d.text==='string')window.KOBBus?.speak(d.text);}});
for(const evt of ['dual:tts-change','dual:sfx-change'])window.addEventListener(evt,()=>{
 for(const f of entries.keys())C.frameBridge.audio(f);
});
for(const evt of ['dual:theme-change','kob:arch','kob:profile-layers'])window.addEventListener(evt,()=>queueMicrotask(()=>{for(const f of entries.keys())syncBeauty(f);}));
new MutationObserver(()=>{for(const f of entries.keys())if(!f.isConnected)clear(f);}).observe(document.documentElement,{childList:true,subtree:true});
})();




