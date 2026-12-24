
/* Δ41 · Existing original apps as native tabs, never global DOM injection. */
(() => {
    'use strict';
    const C = window.IFSWCore;
    const E = id => document.getElementById(id);
    const catalog = [
        {title:'Workspace · Home', url:'apps/workspace-home.html', icon:'78', description:'Home local Δ50'},
        {title:'Text-book', url:'apps/universo/Texto-book.html', icon:'▤', description:'Formatador de livros'},
        {title:'a€OEM', url:'apps/universo/%C3%B0%C5%B8%C2%A6%E2%80%A0%E2%8A%95OEM-.html', icon:'⊕', description:'Espaço da Mente · Fractal 369'},
                {title:'Nanai Scroll', url:'apps/universo/nanai.html', icon:'▣'},
        {title:'Dual Kard Mônada', url:'apps/universo/monada.html', icon:'◈'},
        {title:'CTDI · MetaLux', url:'apps/universo/ctdi.html', icon:'∆', description:'Busca documental local e voz'},
        {title:'78Frames · Monólito', url:'apps/universo/78Frames.html', icon:'▧', description:'BG sob demanda · Motor 78K'},
        {title:'78F · Compacto', url:'apps/universo/78F.html', icon:'▧', description:'Versão leve do 78Frames'},
        {title:'Domrii Slice 939', url:'apps/universo/slice.html', icon:'[=]'},
        {title:'EnterTeMents', url:'apps/universo/entertainments.html', icon:'◇'},
        {title:'Domrii Almas Líber', url:'apps/universo/domrii.html', icon:'∆'},
        {title:'Nébula Gallery', url:'apps/universo/nebula.html', icon:'▤'}
    ];
    function open(win, app) {
        if (!win?.isConnected) return;
        const url = new URL(app.url, document.baseURI).href;
        if (win.classList.contains('minimized')) C.restoreWindow(win.id);
        win.classList.remove('collapsed','peeked');
        const data = C.getTabData(win);
        const existing = data.tabs.find(tab => tab.url === url);
        const ttsOwner=window.Delta41TTS.defaultMode(url);
        if (existing) C.setActiveTab(win, existing.id);
        else if (data.tabs.length === 1 && data.tabs[0].url === 'about:blank') {
            Object.assign(data.tabs[0], {url,title:app.title,ttsOwner});
            C.setActiveTab(win,data.tabs[0].id);
        } else {
            const tab = C.addTabs(win,[{url,title:app.title,ttsOwner}])[0];
            if (!tab) return;
        }
        C.bringToFront(win);
        C.closeTabSwitcher();
    }
    function render(win) {
        const grid = E('tabGrid');
        E('tabRailTitle').textContent = 'Universo · Apps originais';
        E('tabRailCount').textContent = String(catalog.length);
        grid.replaceChildren();
        catalog.forEach((app,index) => {
            const card = document.createElement('div');
            card.className = 'tab-card carrossel-cartao';
            card.dataset.moduleId = app.url.split('/').pop().replace(/\.html$/i,'');
            card.innerHTML = '<div class="tab-card-inner"><button type="button" class="tab-card-main"><span class="tab-card-head"><span class="tab-pill-cover"><span class="tab-pill-kicker">HTML</span><span class="tab-favicon"></span><span class="tab-pill-index"></span></span><span class="tab-card-info"><span class="tab-title"></span><span class="tab-url"></span></span></span></button><div class="tab-card-footer"><span class="tab-status">Sob demanda</span><div class="tab-card-actions"><button class="tab-action" type="button" aria-label="Abrir módulo">↗</button></div></div></div>';
            card.querySelector('.tab-favicon').textContent = app.icon;
            card.querySelector('.tab-pill-index').textContent = String(index+1).padStart(2,'0');
            card.querySelector('.tab-title').textContent = app.title;
            card.querySelector('.tab-url').textContent = app.description || 'Universo · Original';
            card.querySelectorAll('button').forEach(b => b.onclick = () => open(win,app));
            grid.append(card);
        });
    }
    E('d41-kard').onclick = () => {
        const win = C.state.currentSwitcherWin || C.state.activeWindow || C.getWin(C.createSessionWindow('about:blank'));
        open(win,catalog[0]);
    };
    E('d41-home').onclick = () => {
        C.closeTabSwitcher();
        if (parent !== window) parent.postMessage({type:'ALMAS_HOME'},'*');
        else location.href = 'index.html';
    };
    function refreshOwner() {
        const win = C.state.currentSwitcherWin || C.state.activeWindow;
        const tab = win && C.getActiveTab(win);
        const value = window.Delta41TTS.modeFor(tab);
        const b = E('d41-tts-owner');
        b.textContent = 'Voz · ' + ({auto:'Auto',document:'Doc',session:'iFSw'})[value];
        b.disabled = !tab;
        b.title = 'Alternar proprietário do TTS da aba: auto / documento / iFSw';
    }
    E('d41-tts-owner').onclick = () => {
        const win = C.state.currentSwitcherWin || C.state.activeWindow;
        if (!win) return;
        const tab = C.getActiveTab(win);
        if (!tab) return;
        const modes = ['auto','document','session'];
        tab.ttsOwner = modes[(modes.indexOf(window.Delta41TTS.modeFor(tab))+1)%3];
        tab.ttsOwnerExplicit=true;
        const frame = win.querySelector('.win-frame');
        if (frame) window.Delta41TTS.bind(frame,tab);
        if (tab.ttsOwner === 'document') window.KOBLLUX?.stopSpeech();
        C.saveTabs(win);
        refreshOwner();
    };
    new MutationObserver(refreshOwner).observe(E('tabGrid'),{childList:true});
    window.addEventListener('ifsw:tabs-change',refreshOwner);
    window.Delta41Universe = {render,open,catalog};
    refreshOwner();
})();

