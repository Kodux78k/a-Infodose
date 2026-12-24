

/* CobOS V1 · defaultItems originais, Monolith integrado */
window.COB_DEFAULT_SYMBOLS=[["home", "https://www.infodose.com.br", "Infodose", "⌂"], ["78frames", "https://www.infodose.com.br/oiDual/KODUX/78K/APPS/78F.html", "78Frames", "꩜"], ["feeling", "https://www.infodose.com.br/oiDual/KODUX/78K/APPS/78EM.html", "Feeling", "◌"], ["nebula", "https://www.infodose.com.br/oiDual/KODUX/78K/APPS/78NP.html", "Nebula", "◘"], ["void", "https://www.infodose.com.br/splash.html", "Void", "Φ"], ["hub", "https://kodux78k.github.io/oiDual--Y-/M0D/iFS/", "Hub", "Φ"]];
(()=>{'use strict';if(window.CobOS)return;
const C=window.IFSWCore,$=id=>document.getElementById(id),D=window.IFSWDocs,P=window.IFSWPills;
const get=(k,d='')=>{try{return localStorage.getItem(k)??d}catch(_){return d}},set=(k,v)=>{try{localStorage.setItem(k,String(v));return true}catch(_){return false}};
const parse=(v,d)=>{try{return JSON.parse(v)}catch(_){return d}};
let timer,editing=null,previewDoc=null,previewUrl=null,previewTarget=null,safe=true,solarTimer=null,epoch=0;
function toast(t){const el=$('cobToast');el.textContent=t;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2400);const dialog=document.querySelector('.cob-dialog[open]');if(dialog){let msg=dialog.querySelector('.cob-live');if(!msg){msg=document.createElement('p');msg.className='cob-live';msg.setAttribute('role','status');dialog.prepend(msg);}msg.textContent=t;}}
function ready(){if(C.state.booted&&window.IFSWTabs)return Promise.resolve();return new Promise(r=>window.addEventListener('ifsw:ready',r,{once:true}));}
function target(w=C.state.activeWindow){if(w?.isConnected&&C.stackWrap.contains(w))return w;const live=[...C.stackWrap.querySelectorAll(C.SESSION_SEL)].find(x=>!x.classList.contains('minimized'));return live||C.getWin(C.createSessionWindow({src:'about:blank'}));}
function activate(w){if(w.classList.contains('minimized'))C.restoreWindow(w.id);if(w.dataset.suspended==='true')C.restoreSession(w.id);if(w.classList.contains('collapsed'))C.toggleCollapse(w.id);if(w.classList.contains('peeked'))C.togglePeek(w.id);C.bringToFront(w);return w;}
function normalizeURL(value){try{let v=String(value||'').trim();if(!v)return null;if(/^[\w-]+(?:\.[\w-]+)+(?=[/:?#]|$)/.test(v)&&!/[.]html?(?:$|[?#])/i.test(v))v='https://'+v;const u=new URL(v,document.baseURI);return ['https:','http:'].includes(u.protocol)||(u.protocol==='file:'&&location.protocol==='file:')?u.href:null;}catch(_){return null;}}
async function openURL(url,label,w){await ready();const u=normalizeURL(url);if(!u){toast('URL inválida. Use HTTP(S) ou arquivo local.');return false;}w=activate(target(w));const d=C.getTabData(w),existing=d.tabs.find(t=>t.url===u&&!t.docId);if(existing)C.setActiveTab(w,existing.id);else C.addTab(w,u,{title:label||new URL(u).hostname});C.closeTabSwitcher();return true;}
function openDialog(id){const d=$(id);if(!d.open)d.showModal();}
function closeDialog(id){if($(id).open)$(id).close();}
function formatFor(name,text){return /\.html?$/i.test(name)?'html':/\.(md|markdown)$/i.test(name)?'md':/\.txt$/i.test(name)?'txt':P.detect(text);}
function filename(name,text){name=String(name||'').trim();if(!name)return P.nameFor(text,P.detect(text));return /\.(html?|md|markdown|txt)$/i.test(name)?name:name+'.'+P.detect(text);}
async function downloadTab(tab=C.state.activeWindow&&C.getActiveTab(C.state.activeWindow)){if(!tab)return false;try{let doc=null;try{doc=tab.docId&&await D.get(tab.docId);}catch(_){}if(!doc&&typeof tab.originalText==='string')doc={name:tab.filename||tab.title||'documento.txt',text:tab.originalText};if(!doc&&tab.url?.startsWith('data:text/html;charset=utf-8,')&&(tab.format==='html'||!tab.format)){doc={name:tab.filename||tab.title||'documento.html',text:decodeURIComponent(tab.url.split(',').slice(1).join(','))};}if(!doc){toast('Original indisponível no cofre.');return false;}D.download(doc);return true;}catch(e){toast('Não foi possível baixar o original.');return false;}}
function syncDownload(){const tab=C.state.activeWindow&&C.getActiveTab(C.state.activeWindow);$('downloadGlobalBtn').disabled=!(tab&&(tab.kind==='document'||tab.docId));}
async function openDoc(doc,w=target()){if(!doc)return false;await ready();if(!w?.isConnected){toast('A janela de destino foi fechada.');return false;}activate(w);const ok=await P.openSaved(doc,w,true);if(ok){closeRuntime();closeDialog('cobVault');toast('Documento na navegação · aba persistente');}return ok;}
function clearPreview(){const f=$('appFrame');f.setAttribute('sandbox','');f.dataset.ifswTrust='isolated';f.removeAttribute('srcdoc');f.src='about:blank';if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;previewDoc=null;previewTarget=null;}
function closeRuntime(){clearPreview();$('runtimeLayer').classList.remove('state-visible-y');$('viewVault').hidden=false;$('viewEditor').classList.add('state-translated-x');$('sysStatus').textContent='ONLINE';}
function preview(doc){if(!doc)return;
const type=doc.format||formatFor(doc.name,doc.text);
const entry=P.makeDocument(doc.text,doc.name,type,doc.renderOptions || {});
const html=decodeURIComponent(entry.url.slice(entry.url.indexOf(',')+1));
const raw=!safe&&C.frameBridge.eligible(entry)&&confirm('Executar este preview sem sandbox? HTML próprio e confiável apenas. Cancelar abre isolado.');
closeRuntime();previewDoc=doc;previewTarget=target();const f=$('appFrame');
if(raw)f.removeAttribute('sandbox');else f.setAttribute('sandbox','allow-scripts allow-forms allow-downloads');
f.dataset.ifswTrust=raw?'trusted':'isolated';f.removeAttribute('srcdoc');
previewUrl=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));f.src=previewUrl;$('viewVault').hidden=true;$('runtimeLayer').classList.add('state-visible-y');$('sysStatus').textContent=raw?'PREVIEW · RAW':'PREVIEW · SAFE';}
function edit(doc=null){closeRuntime();editing=doc;$('viewVault').hidden=true;$('viewEditor').classList.remove('state-translated-x');$('modTitle').value=doc?.name||'';$('modContent').value=doc?.text||'';$('modTitle').focus();}
async function saveEditor(){const text=$('modContent').value;if(!text.trim()){toast('Insira o conteúdo.');return;}const name=filename($('modTitle').value,text);try{if(editing){const updated={...editing,name,text,updatedAt:Date.now()};await D.update(updated);for(const w of C.stackWrap.querySelectorAll(C.SESSION_SEL)){const d=C.getTabData(w),e=P.makeDocument(text,name,formatFor(name,text));let changed=false;for(const tab of d.tabs){if(tab.docId===updated.id){C.frameBridge.revoke(tab);Object.assign(tab,{url:e.url,title:name,filename:name,format:e.format});changed=true;}}if(changed){C.saveTabs(w);if(w.dataset.suspended==='true'){const t=C.getActiveTab(w);if(t?.docId===updated.id)C.sessionStore.set(w.id,{url:t.url,snapshot:null});}else if(C.getActiveTab(w)?.docId===updated.id)C.setActiveTab(w,d.activeId);}}}else await D.save(text,name);editing=null;closeRuntime();await renderVault();toast('Salvo no cofre global');}catch(e){toast('Cofre indisponível. O editor foi preservado.');}}
async function renderVault(){const stamp=++epoch;let list;try{list=await D.list();}catch(e){$('stackList').textContent='Cofre indisponível neste navegador.';return;}if(stamp!==epoch)return;list.sort((a,b)=>(b.updatedAt||b.createdAt)-(a.updatedAt||a.createdAt));$('vaultCount').textContent=list.length+' ITEMS';const host=$('stackList');host.replaceChildren();if(!list.length){host.textContent='VAULT EMPTY · importe, cole ou crie um módulo.';return;}
for(const doc of list){const el=document.createElement('div');el.className='stack-item';const info=document.createElement('div');const h=document.createElement('h4');h.textContent=doc.name;const size=document.createElement('small');size.textContent=formatFor(doc.name,doc.text).toUpperCase()+' · '+Math.ceil(new Blob([doc.text]).size/1024)+' KB';info.append(h,size);const acts=document.createElement('div');acts.className='stack-actions';for(const [label,action,fn] of [['▶','preview',()=>preview(doc)],['↗','export-to-nav',()=>openDoc(doc)],['✎','edit',()=>edit(doc)],['[v]','download',()=>D.download(doc)],['×','delete',async()=>{if(confirm('Excluir do cofre? As abas já abertas não serão apagadas.')){await D.remove(doc.id);renderVault();}}]]){const b=document.createElement('button');b.type='button';b.dataset.action=action;b.title=({preview:'Prévia', 'export-to-nav':'Abrir em aba',edit:'Editar',download:'Baixar original',delete:'Excluir'})[action];b.setAttribute('aria-label',b.title);b.textContent=label;b.onclick=()=>Promise.resolve(fn()).catch(e=>toast('Operação não concluída.'));acts.append(b);}el.append(info,acts);host.append(el);}}
async function mergeRecords(records){const docs=await D.list();let n=0;for(const r of records){const text=typeof r.text==='string'?r.text:r.content;if(typeof text!=='string')continue;const name=filename(r.name||r.title,text);if(docs.some(d=>d.name===name&&d.text===text))continue;docs.push(await D.save(text,name));n++;}return n;}
async function migrateLegacy(){if(get('cob:78:vault-migrated')==='1')return;const list=parse(get('dual_vault_data','[]'),[]);if(Array.isArray(list)){await mergeRecords(list);set('cob:78:vault-migrated','1');}}
async function openVault(){await ready();openDialog('cobVault');closeRuntime();try{await migrateLegacy();}catch(_){}await renderVault();}
function downloadFile(text,name,type='application/json'){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('orbToggle').onclick=openVault; $('quickAddBtn').onclick=()=>openDialog('cobSymbolEdit'); $('sbxEditBtn').onclick=()=>openDialog('cobSymbolEdit'); for(const b of $('cobVault').querySelectorAll('[data-url]')) b.onclick=async()=>{if(await openURL(b.dataset.url,b.title||b.dataset.id))closeDialog('cobVault');};$('createBtn').onclick=()=>edit();$('cancelEditor').onclick=()=>{editing=null;closeRuntime();};$('saveEditor').onclick=saveEditor;$('dropZone').onclick=$('uploadBtn').onclick=()=>$('uploadInput').click();$('uploadInput').multiple=true;
$('uploadInput').onchange=async e=>{const files=[...e.target.files];e.target.value='';try{for(const f of files){const text=await f.text();if(/\.json$/i.test(f.name)){const payload=parse(text,null),records=Array.isArray(payload)?payload:payload?.docs;if(Array.isArray(records)&&confirm('Mesclar backup com o cofre atual?'))await mergeRecords(records);else toast('JSON não importado. Use um backup do Vault.');}else await D.save(text,filename(f.name,text));}await renderVault();}catch(e){toast('Falha na importação.');}};
$('backupBtn').onclick=async()=>{try{downloadFile(JSON.stringify({app:'COBOS-IFSW',version:'7.9',docs:await D.list()},null,2),'dual-vault-'+Date.now()+'.json');}catch(_){toast('Cofre indisponível.');}};
$('safeBtn').onclick=()=>{if(!C.frameBridge.enabled()){toast('RAW disponível no index-trusted.html ou monólito Trusted.');return;}if(safe&&!confirm('RAW permite execução de código com acesso à origem do Hub. Ativar apenas para seus módulos confiáveis?'))return;safe=!safe;$('safeLabel').textContent=safe?'SAFE':'RAW';};$('themeToggle').onclick=()=>DualTheme.toggle();$('remoteBtn').onclick=async()=>{const url=prompt('URL para abrir na navegação:','https://');if(url&&await openURL(url)){closeDialog('cobVault');}};$('exportBtn').onclick=()=>{if(previewDoc)openDoc(previewDoc,previewTarget).catch(()=>toast('Exportação não concluída.'));};$('closeRuntime').onclick=closeRuntime;$('cobVault').addEventListener('close',closeRuntime);
for(const b of document.querySelectorAll('[data-cob-close]'))b.onclick=()=>closeDialog(b.dataset.cobClose);
const defaults=window.COB_DEFAULT_SYMBOLS.map(([id,url,label,icon])=>({id,url,label,icon,visible:true}));let symbols=parse(get('symbolBarConfig','null'),null);if(!Array.isArray(symbols))symbols=defaults.map(x=>({...x}));symbols=symbols.filter(x=>x&&typeof x.url==='string'&&normalizeURL(x.url));
function renderSymbols(){const host=$('symbol-buttons-container');host.replaceChildren();const list=$('cobSymbolList');list.replaceChildren();for(const item of symbols){const b=document.createElement('button');b.type='button';b.className='symbol-button';b.dataset.url=item.url;b.dataset.id=item.id||'';b.dataset.storeKey=item.id||item.url;b.title=item.label||item.url;b.setAttribute('aria-label',b.title);const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 192 192');
    icon.setAttribute('aria-hidden', 'true');
    icon.classList.add('d46-icon-fallback');
    const glyph = document.createElementNS(icon.namespaceURI, 'text');
    glyph.setAttribute('x', '96');
    glyph.setAttribute('y', '100');
    glyph.setAttribute('dominant-baseline', 'middle');
    glyph.setAttribute('text-anchor', 'middle');
    glyph.setAttribute('font-size', '84');
    glyph.setAttribute('fill', 'currentColor');
    glyph.textContent = item.icon || '◉';
    icon.append(glyph);
    b.append(icon);b.onclick=()=>openURL(b.dataset.url,item.label);if(item.visible!==false)host.append(b);const row=document.createElement('div');row.className='cob-row';const name=document.createElement('span');name.textContent=item.label||item.url;const vis=document.createElement('button');vis.textContent=item.visible===false?'Mostrar':'Ocultar';vis.onclick=()=>{item.visible=item.visible===false;saveSymbols()};const del=document.createElement('button');del.textContent='×';del.onclick=()=>{symbols=symbols.filter(x=>x!==item);saveSymbols()};row.append(name,vis,del);list.append(row);}}
function hydrateIcons() {
  for (const b of $('symbol-buttons-container').querySelectorAll('button[data-url]')) {
    if (b.dataset.iconLoading || !/^https?:/i.test(b.dataset.url)) continue;
    b.dataset.iconLoading = '1';
    const loader = window.DI_ICON_LOADER;
    if (!loader) continue;
    loader.resolveIcon(b.dataset.url).then(url => {
      if (!b.isConnected || !url || !/^(https?:|data:image\/)/i.test(url)) return;
      const fallback = b.querySelector('.d46-icon-fallback');
      const img = document.createElement('img');
      img.className = 'di-btn-icon-img';
      img.alt = '';
      img.hidden = true;
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!b.isConnected) return;
        if (fallback) fallback.remove();
        img.hidden = false;
        b.dataset.d49IconReady = "1";
      };
      img.onerror = () => {
        img.remove();
        if (fallback) { fallback.hidden = false; if (!fallback.isConnected) b.append(fallback); }
        delete b.dataset.d49IconReady;
      };
      b.append(img);
      img.src = url;
    }).catch(() => {});
  }
}
function saveSymbols(){set('symbolBarConfig',JSON.stringify(symbols));renderSymbols();hydrateIcons();}
function paintTTSBar() {
  const compact=$('symbolBar').classList.contains('is-compact');
  const toggle=$('toggleBtn');
  const caption=compact?'Mostrar atalhos e controles de leitura':'Recolher atalhos e controles de leitura';
  toggle.setAttribute('aria-expanded',String(!compact));
  toggle.setAttribute('aria-label',caption);
  toggle.title=caption;
  for(const id of ['btn-prev','btn-next','tts-stop']) $(id).hidden=compact;
}
$('toggleBtn').onclick=()=>{
  $('symbolBar').classList.toggle('is-compact');
  paintTTSBar();
};
paintTTSBar();$('kobAddSymbol').onclick=()=>openDialog('cobSymbolEdit');$('cobSymbolSave').onclick=()=>{const url=normalizeURL($('cobSymbolUrl').value),label=$('cobSymbolName').value.trim();if(!url||!label){toast('Informe nome e URL válidos.');return;}symbols.push({id:'sym-'+Date.now(),url,label,icon:'◉',visible:true});saveSymbols();$('cobSymbolName').value=$('cobSymbolUrl').value='';};$('cobSymbolReset').onclick=()=>{if(confirm('Restaurar atalhos originais do KOB?')){symbols=defaults.map(x=>({...x}));saveSymbols();}};renderSymbols();hydrateIcons();
$('toggleViewportBtn').onclick=()=>{const w=target(); C.toggleCollapse(w.id);}; $('sbxPlayerBtn').onclick=()=>openURL('https://www.youtube.com/embed/Bt_rLbMjJDk','Player'); $('kobTabs').onclick=async()=>{await ready();C.openTabSwitcher(activate(target()));};$('downloadGlobalBtn').onclick=()=>downloadTab();
function solarMode(){const h=new Date().getHours();return h>=6&&h<17?'day':h>=17&&h<19?'sunset':'night';}function paintSettings(){const a=get('cob:solar:auto')==='1';$('statusSolarMode').textContent=DualTheme.get().toUpperCase()+(a?' · AUTO':' · MANUAL');$('cobTTSMode').textContent='Click-to-Speech · '+(DualTTS.get()?'ON':'OFF');$('cobSFXMode').textContent='SFX · '+(DualSFX.get()?'ON':'OFF');const sel=$('cobArchSelect');sel.value=KOBArchRuntime.currentArch().toLowerCase();}
function stopAuto(){clearInterval(solarTimer);solarTimer=null;set('cob:solar:auto','0');paintSettings();}function startAuto(){set('cob:solar:auto','1');DualTheme.set(solarMode());clearInterval(solarTimer);solarTimer=setInterval(()=>{if(DualTheme.get()!==solarMode())DualTheme.set(solarMode());},60000);paintSettings();}
$('kobSolar').onclick=()=>{paintSettings();openDialog('drawerProfile');};$('btnCycleSolar').onclick=()=>{stopAuto();DualTheme.toggle();};$('btnAutoSolar').onclick=()=>get('cob:solar:auto')==='1'?stopAuto():startAuto();$('cobTTSMode').onclick=()=>DualTTS.toggle();$('cobSFXMode').onclick=()=>DualSFX.toggle();for(const [id,key] of [['inputUserId','di_userName'],['inputModel','di_modelName']]){$(id).value=get(key);$(id).onchange=()=>{set(key,$(id).value.trim());window.dispatchEvent(new CustomEvent('kob:statechange'));};}
const sel=$('cobArchSelect');KOBLLUX.getArchetypes().forEach((a,i)=>{const o=document.createElement('option');o.value=a.id.toLowerCase();o.textContent=a.name+' · '+a.voice;o.dataset.idx=i;sel.append(o)});sel.onchange=()=>KOBLLUX.updateArchetype(Number(sel.selectedOptions[0].dataset.idx));$('cobArchSelectBtn').onclick=()=>sel.focus();
for(const ev of ['dual:theme-change','dual:tts-change','dual:sfx-change','kob:arch'])window.addEventListener(ev,paintSettings);const oldSync=C.syncGlobalHeader;C.syncGlobalHeader=function(){oldSync();syncDownload();};
for(const ev of ['ifsw:ready','ifsw:tabs-change','session:state-change','session:restored','session:minimized'])window.addEventListener(ev,syncDownload);document.addEventListener('pointerup',()=>queueMicrotask(syncDownload),{passive:true});
if(get('cob:solar:auto')==='1')startAuto();paintSettings();ready().then(syncDownload);
window.CobOS={version:'7.9',openURL,openVault,openDoc,downloadTab,renderVault,preview,closeRuntime,solar:{startAuto,stopAuto},get shortcuts(){return symbols.map(x=>({...x}))}};window.KOBOS=window.CobOS;window.iFSw=window.iFSw||{};window.iFSw.createSessionWindow=opts=>C.createSessionWindow(opts);window.openCockpitSolar=()=>{paintSettings();openDialog('drawerProfile');};
})();


