
/* Δ41 · Bridge for the existing TudIN Home. No second engine in the same DOM. */
(() => {
    'use strict';
    const C = window.IFSWCore;
    let queue = Promise.resolve();
    const reply = (id, ok, error = '') => parent.postMessage({type:'ALMAS_RESULT', id, ok, error}, '*');
    async function ready() {
        for (let i = 0; i < 240; i++) {
            if (C?.state.booted && window.IFSWPills) return;
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        throw Error('SessionWindow não inicializou');
    }
    function target() {
        let win = C.state.activeWindow;
        if (!win?.isConnected || !C.stackWrap.contains(win)) win = C.getWin(C.createSessionWindow('about:blank'));
        if (win.classList.contains('minimized')) C.restoreWindow(win.id);
        if (win.dataset.suspended === 'true') C.restoreSession(win.id);
        win.classList.remove('collapsed','peeked');
        C.bringToFront(win);
        return win;
    }
    async function open(data) {
        await ready();
        const win = target();
        const name = String(data.name || 'Documento').slice(0,240);
        const text = String(data.content || '');
        let entry;
        if (data.kind === 'url') {
            const url = new URL(data.url);
            const bundled = url.href.startsWith(new URL('apps/',document.baseURI).href);
            if ((!['https:','http:'].includes(url.protocol) && !(location.protocol==='file:' && url.protocol==='file:' && bundled)) || url.username || url.password) throw Error('URL inválida');
            entry = {url:url.href, title:name, ...(bundled ? {ttsOwner:window.Delta41TTS.defaultMode(url.href)} : {})};
        } else if (data.kind === 'pdf') {
            if (!/^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/.test(data.url) || data.url.length > 28e6) throw Error('PDF inválido ou acima de 20 MB');
            const safe = name.replace(/[&<>"']/g,'_');
            const html = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+safe+'</title><style data-id="d41-pdf">body{margin:0;background:#12131a;color:white;font:16px system-ui}a{display:block;padding:14px;color:white}object{width:100%;height:82dvh}</style><a download="'+safe+'" href="'+data.url+'">Baixar PDF original</a><object type="application/pdf" data="'+data.url+'"><p>Prévia PDF indisponível neste navegador. Use Baixar.</p></object>';
            entry = {url:'data:text/html;charset=utf-8,'+encodeURIComponent(html),title:name,kind:'document',format:'pdf'};
        } else {
            if (!text.trim()) throw Error('Documento vazio');
            const type = data.kind==='html' ? 'html' : data.kind==='markdown' || data.kind==='md' ? 'md' : 'txt';
            const existing = data.vaultId && await C.vault.get(data.vaultId).catch(()=>null);
            if (existing) { await C.nebula.openSaved(existing, win); return; }
            const result = await C.nebula.ingest(text, win, {name, type, tools:true, workspace:false});
            if (!result) throw Error('Falha ao abrir documento.');
            return;
        }
        const tabs = C.getTabData(win);
        const found = tabs.tabs.find(tab => tab.url===entry.url || (entry.docId && tab.docId===entry.docId));
        if (found) C.setActiveTab(win,found.id);
        else if (tabs.tabs.length===1 && tabs.tabs[0].url==='about:blank') {
            Object.assign(tabs.tabs[0],entry);
            C.setActiveTab(win,tabs.tabs[0].id);
        } else if (!C.addTabs(win,[entry]).length) throw Error('Falha ao abrir aba.');
        C.bringToFront(win);
        await C.saveSessions();
    }
    addEventListener('message', event => {
        if (parent===window || event.source!==parent || !(event.origin===location.origin || event.origin==='null' || location.origin==='null')) return;
        const data = event.data;
        if (data?.type==='ALMAS_OPEN' && typeof data.id==='string') queue=queue.catch(()=>{}).then(()=>open(data)).then(()=>reply(data.id,true),err=>reply(data.id,false,err.message));
        if (data?.type==='ALMAS_THEME' && ['day','night','sunset'].includes(data.theme)) window.DualTheme?.set(data.theme);
    });
    if (parent!==window) ready().then(()=>parent.postMessage({type:'ALMAS_READY'},'*')).catch(err=>parent.postMessage({type:'ALMAS_FAILED',error:err.message},'*'));
})();

