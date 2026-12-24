
/* Δ41 · Nébula: one confirmation per document, original preserved in native vault. */
(() => {
    'use strict';
    const C = window.IFSWCore;
    if (C.nebula) return;
    const $ = id => document.getElementById(id);
    const menu = $('nebulaActions');
    const files = $('nebulaFileInput');
    const paste = $('pasteText');
    const composer = $('pasteComposer');
    const format = $('pasteFormat');
    const status = $('pasteStatus');
    const detected = $('pasteDetected');
    const warning = $('pasteWarning');
    const openBtn = menu.querySelector('[value=open]');
    let target = null, fileTarget = null, filename = '', queue = [], busy = false, request = 0;
    const notify = text => { status.textContent = text; window.toast?.(text); };
    const validTarget = win => !!win?.isConnected && C.stackWrap.contains(win) && win.matches(C.SESSION_SEL);
    function resolveTarget(win, newWindow = false) {
        if (!newWindow && validTarget(win)) return win;
        if (win && !validTarget(win) && !newWindow) throw Error('A nave de destino foi fechada.');
        return C.getWin(C.createSessionWindow({src:'about:blank', title:'Nova nave'}));
    }
    function detect(text) {
        const t = String(text ?? '').trim();
        if (/^(?:<!doctype\s+html|<html\b|<head\b|<body\b|<(?:div|section|article|main|style|script|svg|p|h[1-6]|canvas|header|footer|form|button)\b)/i.test(t)) return 'html';
        if (/^(?:#{1,6}\s+|```|~~~|::\w+|\s*[-*+]\s+|\s*>\s+)/m.test(t) || /\*\*[^*\n]+\*\*|\[\[btn:|\[[^\]]+\]\([^\)]+\)/.test(t)) return 'md';
        return 'txt';
    }
    const extension = name => /\.html?$/i.test(name) ? 'html' : /\.(md|markdown)$/i.test(name) ? 'md' : /\.txt$/i.test(name) ? 'txt' : null;
    function nameFor(text, type) {
        let title = '';
        if (type === 'html') { const doc = new DOMParser().parseFromString(text, 'text/html'); title = doc.title || doc.querySelector('h1')?.textContent || ''; }
        else title = String(text).split(/\r?\n/).find(line => line.trim()) || '';
        title = title.replace(/^\s*#{1,6}\s*/, '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').trim().slice(0, 64);
        return (title || 'Nova pílula') + '.' + type;
    }
    function makeDocument(text, name = '', type = extension(name) || detect(text), options = {}) {
        const title = name || nameFor(text, type);
        const html = Delta41Document.render(text, title, type, options);
        return {url:'data:text/html;charset=utf-8,' + encodeURIComponent(html), title, kind:'document', format:type};
    }
    async function archiveEntry(text, name, type, options) {
        const entry = makeDocument(text, name, type, options);
        try {
            const doc = await C.vault.save(text, entry.title);
            await C.vault.update({...doc, format:type, renderOptions:options, renderedHTML:decodeURIComponent(entry.url.slice('data:text/html;charset=utf-8,'.length))});
            entry.docId = doc.id;
        } catch (_) { entry.originalText = String(text); notify('Original em memória · cofre indisponível.'); }
        return entry;
    }
    async function ingest(text, win = C.state.activeWindow, opts = {}) {
        if (!String(text ?? '').trim()) return null;
        const name = opts.name || '';
        if (opts.newWindow) C.closeTabSwitcher();
        const type = opts.type && opts.type !== 'auto' ? opts.type : extension(name) || detect(text);
        if (!['html','md','txt'].includes(type)) throw Error('Formato inválido.');
        const dest = resolveTarget(win, !!opts.newWindow);
        if (!dest) throw Error('Não foi possível criar nave.');
        const entry = await archiveEntry(String(text), name, type, {tools:opts.tools !== false, workspace:!!opts.workspace});
        if (!validTarget(dest)) throw Error('Nave fechada durante a importação.');
        if(opts.askTrust===true&&type==='html')C.frameBridge.authorize(entry);
        if (dest.classList.contains('minimized')) C.restoreWindow(dest.id);
        dest.classList.remove('collapsed','peeked');
        const data = C.getTabData(dest);
        let added;
        if (data.tabs.length === 1 && data.tabs[0].url === 'about:blank') {
            added = Object.assign(data.tabs[0], entry);
            C.setActiveTab(dest, added.id);
            C.closeTabSwitcher();
        } else added = C.addTabs(dest, [entry])[0];
        C.bringToFront(dest);
        await C.saveSessions();
        notify('Pílula ' + type.toUpperCase() + ' · original preservado.');
        return added;
    }
    async function openSaved(doc, win, askTrust=false) {
        const dest = resolveTarget(win);
        const found = C.getTabData(dest).tabs.find(t => t.docId === doc.id);
        if (dest.classList.contains('minimized')) C.restoreWindow(dest.id);
        dest.classList.remove('collapsed','peeked');
        if (found) { if(askTrust)C.frameBridge.authorize(found);C.setActiveTab(dest, found.id); C.closeTabSwitcher(); }
        else {const entry={...makeDocument(doc.text,doc.name,doc.format || extension(doc.name) || detect(doc.text),doc.renderOptions || {}),...(doc.renderedHTML ? {url:'data:text/html;charset=utf-8,'+encodeURIComponent(doc.renderedHTML)} : {}),docId:doc.id};
          if(askTrust)C.frameBridge.authorize(entry);C.addTabs(dest,[entry]);}
        C.bringToFront(dest);
        await C.saveSessions();
        return true;
    }
    async function copyOriginal(tab) {
        if (typeof tab.originalText === 'string') return C.copyTabUrl(tab.originalText);
        const doc = tab.docId && await C.vault.get(tab.docId);
        return doc ? C.copyTabUrl(doc.text) : false;
    }
    function selectedType() { return format.value === 'auto' ? extension(filename) || detect(paste.value) : format.value; }
    function update() {
        const type = selectedType();
        detected.textContent = type.toUpperCase();
        warning.hidden = type !== 'html';
        $('d41-tools').disabled = type === 'html';
        $('d41-workspace').disabled = type === 'html';
        openBtn.disabled = busy || !paste.value.trim();
        $('d41-import-preview').hidden = true;
        $('d41-import-preview').removeAttribute('srcdoc');
    }
    function show(text = '', win = C.state.activeWindow, name = '', message = '') {
        target = win || null; filename = name;
        composer.hidden = false;
        paste.value = text;
        format.value = 'auto';
        $('d41-doc-name').value = name;
        $('d41-tools').checked = true;
        $('d41-workspace').checked = false;
        $('d41-new-window').checked = false;
        status.textContent = message || 'Revise a pílula antes de abrir.';
        if (!menu.open) menu.showModal();
        update();
    }
    function bareURL(text) {
        const value=String(text||'').trim();
        if (!/^https?:\/\/[^\s]+$/i.test(value)) return null;
        try { const url=new URL(value); return ['https:','http:'].includes(url.protocol) ? url.href : null; } catch {return null;}
    }
    function openURL(url, win, newWindow=false) {
        const dest=resolveTarget(win,newWindow);
        if (!dest) throw Error('Sessão indisponível.');
        const data=C.getTabData(dest);
        if (data.tabs.length===1 && data.tabs[0].url==='about:blank') {
            C.updateTabUrl(dest,data.activeId,url);
            C.setActiveTab(dest,data.activeId);
        } else C.addTab(dest,url);
        C.bringToFront(dest);
        menu.close();
        return true;
    }
    async function pasteFromClipboard(win = C.state.activeWindow) {
        const current = ++request;
        show('',win,'','Cole o conteúdo ou aguarde a leitura do clipboard.');
        let text = '';
        try { text = await navigator.clipboard.readText(); } catch (_) {}
        if (current !== request || !menu.open || paste.value) return;
        if (text) { const url=bareURL(text); if(url){try{openURL(url,win);return;}catch(err){notify(err.message);}} paste.value = text; update(); status.textContent = 'Confira formato e opções antes de gerar.'; }
        else paste.focus();
    }
    function chooseFiles(win) { fileTarget = win || null; C.closeTabSwitcher(); files.click(); }
    async function nextFile() {
        if (!queue.length) { if (menu.open) menu.close(); return; }
        const item = queue.shift();
        show(item.text, item.target, item.name, 'Importação · ' + (queue.length + 1) + ' restante(s)');
    }
    files.onchange = async () => {
        const selected = [...files.files]; files.value = '';
        if (busy) return;
        busy = true;
        let dest = fileTarget || C.state.activeWindow;
        try {
            for (const file of selected) {
                const type = extension(file.name);
                if (!type) {notify('Formato não suportado: '+file.name);continue;}
                try {
                    if (!validTarget(dest)) dest = resolveTarget(null);
                    await ingest(await file.text(),dest,{name:file.name,type,tools:true,workspace:false,askTrust:true});
                } catch (err) {notify(file.name+': '+err.message);}
            }
            if(menu.open)menu.close();
        } finally {busy=false;}
    };
    $('fileTabButton').onclick = () => chooseFiles(C.state.currentSwitcherWin || C.state.activeWindow);
    $('pasteGlobalBtn').onclick = () => pasteFromClipboard(C.state.activeWindow);
    $('pasteTabBtn').onclick = () => {const win = C.state.currentSwitcherWin || C.state.activeWindow; C.closeTabSwitcher(); pasteFromClipboard(win);};
    menu.querySelector('[value=paste]').onclick = () => pasteFromClipboard(target);
    menu.querySelector('[value=import]').onclick = () => chooseFiles(target);
    menu.querySelector('[value=close]').onclick = () => { queue = []; menu.close(); };
    paste.addEventListener('input', update);
    format.addEventListener('change', update);
    $('d41-tools').onchange = update;
    $('d41-workspace').onchange = update;
    $('d41-preview-btn').onclick = () => {
        const p = $('d41-import-preview');
        const type = selectedType();
        const html = Delta41Document.render(paste.value, $('d41-doc-name').value || filename || nameFor(paste.value,type), type, {tools:$('d41-tools').checked, workspace:$('d41-workspace').checked});
        // Preview is inert: no scripts, network, forms, or navigation allowed.
        const doc = new DOMParser().parseFromString(html,'text/html');
        doc.querySelectorAll('script,iframe,object,embed,link,base,meta[http-equiv]').forEach(n => n.remove());
        const csp = doc.createElement('meta'); csp.httpEquiv = 'Content-Security-Policy'; csp.content = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'";
        doc.head.prepend(csp);
        if (type !== 'html' && !doc.querySelector('[data-ifsw-beauty-css]')) { const s=doc.createElement('style'); s.textContent=KOBBeauty.css; doc.head.append(s); }
        p.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
        p.hidden = false;
    };
    openBtn.onclick = async () => {
        if (busy) return;
        busy = true; openBtn.disabled = true;
        try {
            const type = selectedType();
            const url=bareURL(paste.value); if(url){openURL(url,target,$('d41-new-window').checked);return;}
            const added = await ingest(paste.value, target, {name:$('d41-doc-name').value.trim() || filename,type,tools:$('d41-tools').checked,workspace:$('d41-workspace').checked,newWindow:$('d41-new-window').checked,askTrust:true});
            if (added) await nextFile();
        } catch (err) { notify(err.message); }
        finally { busy = false; update(); }
    };
    menu.addEventListener('close', () => { ++request; queue = []; paste.value = ''; $('d41-import-preview').removeAttribute('srcdoc'); composer.hidden = true; });
    $('savedDocsBtn').onclick = () => document.querySelector('[data-tab-filter=vault]').click();
    const launch = $('openKobBtn');
    let timer = 0, held = false, start = null;
    launch.addEventListener('pointerdown', e => {if (e.button !== 0) return; held=false; start=[e.clientX,e.clientY]; timer=setTimeout(() => {held=true;show('',C.state.activeWindow);},520);});
    launch.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>12)clearTimeout(timer);});
    for (const event of ['pointerup','pointercancel','lostpointercapture']) launch.addEventListener(event,()=>clearTimeout(timer));
    launch.addEventListener('click',e=>{if(held){e.preventDefault();e.stopImmediatePropagation();held=false;}},true);
    launch.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(timer);show('',C.state.activeWindow);});
    C.nebula = window.IFSWPills = {version:'41',detect,nameFor,makeDocument,ingest,openSaved,copyOriginal,pasteFromClipboard,show};
})();

